export type MusicEmbed = {provider:"Spotify"|"YouTube"|"SoundCloud";src:string;url:string};

export function parseMusicLink(value:string):MusicEmbed|null {
  try {
    const url=new URL(value.trim());
    if(url.protocol!=="https:"||url.username||url.password||url.port)return null;
    const host=url.hostname.toLowerCase();
    if(host==="open.spotify.com"){
      const match=url.pathname.match(/^\/(?:intl-[a-z]{2}\/)?(?:embed\/)?(track|playlist|album|artist|episode|show)\/([A-Za-z0-9]{22})\/?$/);
      if(!match)return null;
      return{provider:"Spotify",src:`https://open.spotify.com/embed/${match[1]}/${match[2]}`,url:`https://open.spotify.com/${match[1]}/${match[2]}`};
    }
    if(["youtube.com","www.youtube.com","m.youtube.com","youtu.be"].includes(host)){
      const id=host==="youtu.be"?url.pathname.slice(1):url.pathname==="/watch"?url.searchParams.get("v"):url.pathname.match(/^\/(?:embed|shorts)\/([A-Za-z0-9_-]{11})\/?$/)?.[1];
      if(!id||!/^[A-Za-z0-9_-]{11}$/.test(id))return null;
      return{provider:"YouTube",src:`https://www.youtube-nocookie.com/embed/${id}`,url:`https://www.youtube.com/watch?v=${id}`};
    }
    if(["soundcloud.com","www.soundcloud.com"].includes(host)&&/^\/[a-zA-Z0-9_-]+\/(?:sets\/)?[a-zA-Z0-9_-]+\/?$/.test(url.pathname)){
      const canonical=`https://soundcloud.com${url.pathname}`;
      return{provider:"SoundCloud",src:`https://w.soundcloud.com/player/?url=${encodeURIComponent(canonical)}&auto_play=false&show_artwork=true&visual=true`,url:canonical};
    }
  }catch{}
  return null;
}
