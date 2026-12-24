/* Offline contract tests. Supabase is mocked: no accounts, emails or SMS are sent. */
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");
const ts = require("typescript");
const root = path.resolve(__dirname, "..");
let passed = 0;

function harness(overrides = {}) {
  const calls = [];
  const replies = {};
  const env = {
    NODE_ENV: "test",
    NEXT_PUBLIC_SUPABASE_URL: "https://auth-test.invalid",
    NEXT_PUBLIC_SUPABASE_ANON_KEY: "offline-test-public-key-at-least-thirty-characters",
    NEXT_PUBLIC_SITE_URL: "http://127.0.0.1:3000",
    NEXT_PUBLIC_PHONE_AUTH_ENABLED: "true",
    NEXT_PUBLIC_GITHUB_AUTH_ENABLED: "true",
    NEXT_PUBLIC_WECHAT_AUTH_ENABLED: "true",
    NEXT_PUBLIC_WECHAT_OAUTH_PROVIDER: "custom:wechat",
    ...overrides,
  };
  const auth = new Proxy({}, {get: (_, name) => async (...args) => {
    calls.push({name,args});
    if (replies[name] instanceof Error) throw replies[name];
    return replies[name] ?? {error:null,data:{user:{id:"test-user"},session:{access_token:"offline-test"},url:"https://auth-test.invalid/auth/v1/authorize"}};
  }});
  const client = {auth,rpc:async (...args)=>{calls.push({name:"rpc",args});return replies.rpc??{data:true,error:null};}};
  const cache = new Map();
  function load(file) {
    const filename = path.resolve(root,file);
    if (cache.has(filename)) return cache.get(filename).exports;
    const module = {exports:{}}; cache.set(filename,module);
    const localRequire = id => {
      if (id === "@/lib/supabase/server") return {createClient:async()=>client};
      if (id === "next/cache") return {revalidatePath:()=>{}};
      if (id === "next/headers") return {headers:async()=>new Headers({"x-nf-client-connection-ip":"192.0.2.4"})};
      if (id === "next/navigation") return {redirect:destination=>{const error=new Error("test redirect");error.destination=destination;throw error;}};
      if (id.startsWith("@/")) return load(`src/${id.slice(2)}.ts`);
      return require(id);
    };
    const compiled = ts.transpileModule(fs.readFileSync(filename,"utf8"),{compilerOptions:{target:ts.ScriptTarget.ES2022,module:ts.ModuleKind.CommonJS,esModuleInterop:true}}).outputText;
    vm.runInNewContext(`(function(require,module,exports){${compiled}\n})`,{process:{env},URL,Headers,FormData,console},{filename})(localRequire,module,module.exports);
    return module.exports;
  }
  return {actions:load("src/app/actions/auth.ts"),load,calls,replies};
}
function form(values) {const data=new FormData();for(const [key,value]of Object.entries(values))data.set(key,String(value));return data;}
async function test(name,run) {await run();passed++;console.log(`PASS ${name}`);}

(async()=>{
  await test("phone normalization and malformed numbers",()=>{
    const {phoneSchema}=harness().load("src/lib/phone-auth.ts");
    assert.equal(phoneSchema.parse("0912 345 678"),"+84912345678");
    assert.equal(phoneSchema.parse("+1 (202) 555-0199"),"+12025550199");
    for(const value of ["abc0912345678","+00012345678","12","+84912345678\nattack","+"+"1".repeat(50)])assert.equal(phoneSchema.safeParse(value).success,false);
  });
  for(const mode of ["login","signup","recovery"])await test(`SMS ${mode} creation policy`,async()=>{
    const h=harness();const result=await h.actions.requestPhoneCodeAction(form({mode,phone:"0912345678",displayName:"Bạn thử",acceptedTerms:true}));
    assert.equal(result.ok,true);assert.equal(result.data.phone,"+84912345678");
    const call=h.calls.find(item=>item.name==="signInWithOtp");
    assert.equal(call.args[0].options.shouldCreateUser,mode==="signup");
    assert.equal(call.args[0].phone,"+84912345678");
  });
  await test("signup requires display name and consent before SMS",async()=>{
    const h=harness();assert.equal((await h.actions.requestPhoneCodeAction(form({mode:"signup",phone:"0912345678"}))).ok,false);assert.equal(h.calls.length,0);
  });
  await test("disabled phone rejects direct server requests",async()=>{
    const h=harness({NEXT_PUBLIC_PHONE_AUTH_ENABLED:"false"});assert.equal((await h.actions.requestPhoneCodeAction(form({mode:"login",phone:"0912345678"}))).ok,false);assert.equal((await h.actions.verifyPhoneCodeAction(form({mode:"login",phone:"0912345678",code:"123456"}))).ok,false);assert.equal(h.calls.length,0);
  });
  await test("missing CAPTCHA blocks SMS before provider",async()=>{
    const h=harness({AUTH_CAPTCHA_REQUIRED:"true",NEXT_PUBLIC_TURNSTILE_SITE_KEY:"test-public-site-key"});assert.equal((await h.actions.requestPhoneCodeAction(form({mode:"recovery",phone:"0912345678"}))).ok,false);assert.equal(h.calls.length,0);
  });
  await test("recovery doesn't disclose nonexistent phone",async()=>{
    const h=harness();h.replies.signInWithOtp={error:{code:"user_not_found",message:"user not found"}};
    const result=await h.actions.requestPhoneCodeAction(form({mode:"recovery",phone:"0912345678"}));assert.equal(result.ok,true);assert.match(result.message,/Nếu số điện thoại/);
  });
  await test("SMS transport errors don't pretend delivery",async()=>{
    const h=harness();h.replies.signInWithOtp=new Error("offline");assert.equal((await h.actions.requestPhoneCodeAction(form({mode:"recovery",phone:"0912345678"}))).ok,false);
  });
  await test("invalid or expired SMS never redirects",async()=>{
    const h=harness();h.replies.verifyOtp={error:{message:"expired"},data:{user:null,session:null}};
    const result=await h.actions.verifyPhoneCodeAction(form({mode:"recovery",phone:"0912345678",code:"123456"}));assert.equal(result.ok,false);
    assert.equal(h.calls[0].args[0].type,"sms");
    const before=h.calls.length;assert.equal((await h.actions.verifyPhoneCodeAction(form({mode:"login",phone:"0912345678",code:"abc"}))).ok,false);assert.equal(h.calls.length,before);
  });
  await test("verified SMS recovery goes to password reset",async()=>{
    const h=harness();const result=await h.actions.verifyPhoneCodeAction(form({mode:"recovery",phone:"0912345678",code:"123456",next:"https://external.invalid"}));assert.equal(result.data.next,"/reset-password");
  });
  await test("verified SMS login honors only local next path",async()=>{
    const h=harness();const good=await h.actions.verifyPhoneCodeAction(form({mode:"login",phone:"0912345678",code:"123456",next:"/studio?draft=one"}));assert.equal(good.data.next,"/studio?draft=one");
    const bad=await h.actions.verifyPhoneCodeAction(form({mode:"login",phone:"0912345678",code:"123456",next:"//external.invalid"}));assert.equal(bad.data.next,"/learn");
    const paused=await h.actions.verifyPhoneCodeAction(form({mode:"login",phone:"0912345678",code:"123456",next:"/feed"}));assert.equal(paused.data.next,"/learn");
    const deepLearn=await h.actions.verifyPhoneCodeAction(form({mode:"login",phone:"0912345678",code:"123456",next:"/learn/rooms/web1-01"}));assert.equal(deepLearn.data.next,"/learn/rooms/web1-01");
  });
  await test("SMS throttling is enforced server-side",async()=>{
    const h=harness();for(let i=0;i<5;i++)assert.equal((await h.actions.requestPhoneCodeAction(form({mode:"login",phone:"0912345678"}))).ok,true);
    assert.equal((await h.actions.requestPhoneCodeAction(form({mode:"login",phone:"0912345678"}))).ok,false);assert.equal(h.calls.length,5);
  });
  await test("OAuth allowlist rejects unknown or disabled providers",async()=>{
    const h=harness();assert.equal((await h.actions.startOAuthAction("google","/learn")).ok,false);assert.equal((await h.actions.startOAuthAction("https://external.invalid","/learn")).ok,false);assert.equal(h.calls.length,0);
  });
  await test("GitHub uses PKCE callback with sanitized next",async()=>{
    const h=harness();assert.equal((await h.actions.startOAuthAction("github","//external.invalid")).ok,true);
    const input=h.calls[0].args[0];assert.equal(input.provider,"github");assert.equal(input.options.skipBrowserRedirect,true);
    const callback=new URL(input.options.redirectTo);assert.equal(callback.origin,"http://127.0.0.1:3000");assert.equal(callback.pathname,"/auth/callback");assert.equal(callback.searchParams.get("next"),"/learn");
  });
  await test("WeChat only uses configured custom broker identifier",async()=>{
    const h=harness();assert.equal((await h.actions.startOAuthAction("wechat","/learn")).ok,true);assert.equal(h.calls[0].args[0].provider,"custom:wechat");
    const bad=harness({NEXT_PUBLIC_WECHAT_OAUTH_PROVIDER:"https://external.invalid"});assert.equal((await bad.actions.startOAuthAction("wechat","/learn")).ok,false);assert.equal(bad.calls.length,0);
  });
  await test("email recovery uses recovery OTP type and normalized address",async()=>{
    const h=harness();await assert.rejects(h.actions.verifyRecoveryCodeAction(form({email:" User@Example.COM ",code:"123456"})),error=>error.destination==="/reset-password");
    assert.equal(h.calls[0].args[0].type,"recovery");assert.equal(h.calls[0].args[0].email,"user@example.com");
  });
  await test("resend email uses signup type, never recovery",async()=>{
    const h=harness();assert.equal((await h.actions.resendConfirmationAction(form({email:"USER@example.com"}))).ok,true);assert.equal(h.calls[0].args[0].type,"signup");assert.equal(h.calls[0].args[0].email,"user@example.com");
  });
  await test("placeholder configuration never enables auth",async()=>{
    const h=harness({NEXT_PUBLIC_SUPABASE_URL:"https://your-project-ref.supabase.co",NEXT_PUBLIC_SUPABASE_ANON_KEY:"your-public-anon-key-xxxxxxxx"});assert.equal((await h.actions.startOAuthAction("github","/feed")).ok,false);assert.equal((await h.actions.requestPhoneCodeAction(form({mode:"login",phone:"0912345678"}))).ok,false);assert.equal(h.calls.length,0);
  });
  function account({ verified=false, aal="aal1", method="password", age=10, sub="test-user" }={}) {
    const h=harness();
    const user={id:"test-user",factors:[{factor_type:"totp",status:verified?"verified":"unverified"}]};
    h.replies.getUser={data:{user},error:null};
    h.replies.getClaims={data:{claims:{sub,aal,amr:[{method,timestamp:Math.floor(Date.now()/1000)-age}]}},error:null};
    return h;
  }
  const passwordForm=()=>form({password:"offline-only-example",confirmPassword:"offline-only-example"});
  for (const [name,opts] of [
    ["ordinary password session",{}],
    ["expired recovery",{method:"recovery",age:610}],
    ["future timestamp",{method:"otp",age:-300}],
    ["another user",{sub:"other",method:"recovery"}],
    ["pending TOTP",{verified:true,method:"otp"}],
  ]) await test("password reset rejects "+name,async()=>{
    const h=account(opts);
    assert.equal((await h.actions.updatePasswordAction(passwordForm())).ok,false);
    assert.ok(!h.calls.some(c=>c.name==="updateUser"||c.name==="signOut"));
  });
  for(const method of ["otp","recovery"])await test("fresh "+method+" and AAL2 allow reset and global logout",async()=>{
    const h=account({verified:true,aal:"aal2",method});
    await assert.rejects(h.actions.updatePasswordAction(passwordForm()),e=>e.destination==="/login?message=reset-success");
    assert.deepEqual(h.calls.map(c=>c.name),["getUser","getClaims","updateUser","signOut"]);
    assert.equal(h.calls.at(-1).args[0].scope,"global");
  });
  await test("reports failed revocation after password update",async()=>{
    const h=account({method:"otp"});h.replies.signOut={error:{message:"offline"}};
    assert.match((await h.actions.updatePasswordAction(passwordForm())).error,/Đã đổi mật khẩu/);
  });
  await test("unverified enrollment never locks out a user and others keeps this session",async()=>{
    const h=account();assert.equal((await h.actions.revokeSessionsAction("others")).ok,true);
    assert.equal(h.calls.at(-1).args[0].scope,"others");
  });
  await test("invalid scope rejected before contacting Auth",async()=>{
    const h=account();assert.equal((await h.actions.revokeSessionsAction("invalid")).ok,false);assert.equal(h.calls.length,0);
  });
  await test("pending MFA cannot revoke other sessions",async()=>{
    const h=account({verified:true});assert.equal((await h.actions.revokeSessionsAction("global")).ok,false);
    assert.ok(!h.calls.some(c=>c.name==="signOut"));
  });
  await test("missing verified claims fail closed for enrolled users",async()=>{
    const h=account({verified:true});h.replies.getClaims={data:null,error:{message:"failed"}};
    assert.equal((await h.actions.revokeSessionsAction("others")).ok,false);
  });
  await test("global signout requires explicit selection",async()=>{
    const h=account({verified:true,aal:"aal2"});
    await assert.rejects(h.actions.revokeSessionsAction("global"),e=>e.destination==="/login");
    assert.equal(h.calls.at(-1).args[0].scope,"global");
  });
  await test("menu logout stays local",async()=>{
    const h=account();await assert.rejects(h.actions.logoutAction(),e=>e.destination==="/login");
    assert.equal(h.calls.at(-1).args[0].scope,"local");
  });
  await test("masked contact details",()=>{
    const security=harness().load("src/lib/session-security.ts");
    assert.equal(security.maskEmail("private@example.com"),"p•••@example.com");
    assert.equal(security.maskEmail(undefined),null);
  });
  await test("required support CAPTCHA rejects a missing server secret before saving",async()=>{
    const h=harness({AUTH_CAPTCHA_REQUIRED:"true",NEXT_PUBLIC_TURNSTILE_SITE_KEY:"test-site-key"});
    const support=h.load("src/app/actions/support.ts");
    const result=await support.submitSupportTicketAction(form({captchaToken:"mock-only"}));
    assert.equal(result.ok,false);
    assert.match(result.error,/chưa được cấu hình/);
    assert.equal(h.calls.length,0);
  });
  console.log(`${passed} offline auth checks passed. Live Supabase/SMTP/SMS/OAuth not tested.`);
})().catch(error=>{console.error(error);process.exitCode=1;});
