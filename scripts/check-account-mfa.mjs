// In-memory PostgreSQL only. No environment variables, provider keys or external calls.
import { PGlite } from "@electric-sql/pglite";
import { pgcrypto } from "@electric-sql/pglite/contrib/pgcrypto";
import fs from "node:fs";
import assert from "node:assert/strict";

const db = new PGlite({ extensions: { pgcrypto } });
const uid = "12345678-0000-0000-0000-000000000001";
const rows = async sql => (await db.query(sql)).rows;
const denied = sql => assert.rejects(() => rows(sql), e => e.code === "42501");

async function verifyAccess(allowed) {
  const expected = allowed ? 1 : 0;
  assert.equal((await rows("select id from public.profiles")).length, expected);
  assert.equal((await rows("select id from storage.objects")).length, expected);
  assert.equal((await rows("select public.account_mfa_ready() as ready"))[0].ready, allowed);
}

try {
  // Simulate only the platform relations/functions the migrations depend on.
  await db.exec(`
    create role authenticated;
    create role anon;
    create role service_role bypassrls;
    create schema auth;
    create schema storage;
    grant usage on schema auth,storage to anon,authenticated;
    create table auth.users(id uuid primary key,email text,raw_user_meta_data jsonb default '{}');
    create table auth.mfa_factors(user_id uuid,factor_type text,status text);
    create function auth.uid() returns uuid language sql stable as
      $$select nullif(current_setting('request.jwt.claim.sub',true),'')::uuid$$;
    create function auth.jwt() returns jsonb language sql stable as
      $$select current_setting('request.jwt.claims',true)::jsonb$$;
    create table storage.buckets(id text primary key,name text,public boolean,file_size_limit bigint,allowed_mime_types text[]);
    create table storage.objects(id uuid,bucket_id text,name text,owner_id text);
    alter table storage.objects enable row level security;
    grant select on storage.objects to anon,authenticated;
    create function storage.foldername(text) returns text[] language sql as $$select string_to_array($1,'/')$$;
  `);
  const dir = new URL("../supabase/migrations/", import.meta.url);
  for (const file of fs.readdirSync(dir).filter(f => f.endsWith(".sql")).sort()) {
    await db.exec(fs.readFileSync(new URL(file, dir), "utf8"));
    console.log("PASS", file);
  }
  const unguarded = await rows(`
    select relname from pg_class c join pg_namespace n on n.oid = c.relnamespace
    where (n.nspname = 'public' or (n.nspname = 'storage' and relname = 'objects'))
      and relkind = 'r' and (not c.relrowsecurity or not exists (
        select 1 from pg_policy where polrelid = c.oid and polname = 'account_requires_mfa'
          and not polpermissive and polcmd = '*' and polwithcheck is not null
      ))
  `);
  assert.deepEqual(unguarded, []);
  await db.exec(`
    insert into auth.users(id,email) values ('${uid}','example@test.invalid');
    insert into storage.objects(bucket_id,name) values ('avatars','avatar');
    set request.jwt.claim.sub='${uid}';
    set request.jwt.claims='{"aal":"aal1"}';
    set role authenticated;
  `);
  await verifyAccess(true);
  await denied("select * from auth.mfa_factors");
  await db.exec(`
    reset role;
    insert into auth.mfa_factors values ('${uid}','totp','unverified'),(gen_random_uuid(),'totp','verified');
    set role authenticated;
  `);
  await verifyAccess(true);
  await db.exec("reset role; update auth.mfa_factors set status='verified'; set role authenticated;");
  await verifyAccess(false);
  const post = "insert into public.posts(author_id,content) values (auth.uid(),'Test')";
  await denied(post);
  for (const rpc of ["mark_conversation_read(auth.uid())", "create_group_conversation('Test',array[auth.uid()])",
    "get_or_create_direct_conversation(auth.uid())"]) {
    await denied("select public." + rpc);
  }
  assert.equal((await rows("select * from public.get_conversation_overview()")).length, 0);
  await db.exec(`set request.jwt.claims='{"aal":"aal2"}';`);
  await verifyAccess(true);
  await db.exec(post);
  await db.exec("reset role; set request.jwt.claim.sub=''; set role anon;");
  assert.equal((await rows("select id from public.posts")).length, 1);
  await denied("select public.account_mfa_ready()");
  console.log("PASS account MFA policy, membership, Storage, read/write, RPC and guest checks.");
} finally {
  await db.close();
}
