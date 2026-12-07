const chips = [
  "All", "Gaming", "Music", "Rockstar Games", "Podcasts", "Feature Phones",
  "Data Structures", "Apple", "Trailers", "Satire", "Web Development", "Farming simulator",
];

const sidebarMain = ["Home", "Shorts"];
const subscriptions = ["Hanuman Singh", "Lun Dev Code", "Techno Gamerz", "Not Your Type", "NextGraphic"];
const you = ["Your channel", "History", "Playlists", "Watch later", "Liked videos", "Your videos", "Downloads"];

const videos = [
  {
    title: "Google Python Certificate",
    channel: "Become Job Ready with Coursera",
    meta: "Sponsored · Coursera",
    sponsored: true,
    bg: "from-white to-gray-100",
    thumbText: "Explore IT Automation with Python",
    dark: false,
  },
  {
    title: "India's Got Latent But It's @NOTYOURTYPE | Netflix India",
    channel: "Netflix India",
    meta: "10M views · 6d ago",
    duration: "6:25",
    bg: "from-red-900 to-red-600",
    thumbText: "GOT LATENT",
    dark: true,
  },
  {
    title: "Casa Tupka Anthemo | @Yo Yo Honey Singh feat. Priyanshi | Full Video",
    channel: "Yo Yo Honey Singh",
    meta: "94M views · 2w ago",
    duration: "3:06",
    bg: "from-purple-900 via-fuchsia-700 to-amber-600",
    thumbText: "Casa TUPKA",
    dark: true,
  },
  {
    title: "Next.js 16 Full Course | Build an E-commerce App",
    channel: "NextGraphic",
    meta: "1.2M views · 3d ago",
    duration: "2:14:08",
    bg: "from-slate-800 to-slate-950",
    thumbText: "NEXT.JS 16",
    dark: true,
  },
  {
    title: "New Taskbar in Windows 11 - Everything You Need to Know",
    channel: "Techno Gamerz",
    meta: "420K views · 1d ago",
    duration: "8:42",
    bg: "from-blue-700 to-blue-950",
    thumbText: "NEW TASKBAR!",
    dark: true,
  },
  {
    title: "Life After Latent | Full Interview",
    channel: "Lun Dev Code",
    meta: "2.3M views · 5d ago",
    duration: "12:30",
    bg: "from-sky-700 to-slate-800",
    thumbText: "Life After Latent",
    dark: true,
  },
  {
    title: "iPhone 18 Pro vs iPhone 17 Pro - Is It Worth Upgrading?",
    channel: "Apple Insider",
    meta: "860K views · 1w ago",
    duration: "10:15",
    bg: "from-amber-600 to-amber-900",
    thumbText: "iPhone 18 PRO",
    dark: true,
  },
  {
    title: "GTA V Free on Epic Games - How to Claim",
    channel: "Rockstar Fans",
    meta: "3.1M views · 4d ago",
    duration: "5:58",
    bg: "from-orange-500 to-indigo-900",
    thumbText: "GTA FREE",
    dark: true,
  },
  {
    title: "Learn Data Structures in 1 Hour",
    channel: "Code Academy",
    meta: "540K views · 2w ago",
    duration: "1:02:11",
    bg: "from-emerald-700 to-teal-950",
    thumbText: "DSA",
    dark: true,
  },
];

function Icon({ d }: { d: string }) {
  return (
    <svg viewBox="0 0 24 24" className="h-6 w-6 shrink-0 fill-none stroke-current" strokeWidth={1.8}>
      <path d={d} strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

const ICONS: Record<string, string> = {
  Home: "M3 11l9-8 9 8v10h-6v-6H9v6H3z",
  Shorts: "M8 4l8 4-2 1 2 1-8 4-2-1 2-1-8-4z M10 15l6 3",
  "Your channel": "M5 4h14v16H5z M9 10a3 3 0 106 0 3 3 0 00-6 0 M8 17c1-2 7-2 8 0",
  History: "M3 12a9 9 0 109-9 9 9 0 00-7 3 M3 4v4h4 M12 7v5l3 2",
  Playlists: "M4 6h16M4 12h10M4 18h10M17 14l4 3-4 3z",
  "Watch later": "M12 3a9 9 0 100 18 9 9 0 000-18z M12 7v5l4 2",
  "Liked videos": "M7 10v10H3V10z M7 10l4-7c2 0 3 2 2 4l-1 3h7a2 2 0 012 2l-2 7a2 2 0 01-2 1H7",
  "Your videos": "M4 5h16v14H4z M10 9l5 3-5 3z",
  Downloads: "M12 3v12m-5-5l5 5 5-5M5 20h14",
};

export default function YouTubeHome() {
  return (
    <div className="min-h-screen bg-[#0f0f0f] text-white">
      {/* Top bar */}
      <header className="fixed inset-x-0 top-0 z-20 flex h-14 items-center justify-between bg-[#0f0f0f] px-4">
        <div className="flex items-center gap-4">
          <button aria-label="Menu" className="rounded-full p-2 hover:bg-white/10">
            <Icon d="M3 6h18M3 12h18M3 18h18" />
          </button>
          <div className="flex items-center gap-1">
            <span className="flex h-5 w-7 items-center justify-center rounded-md bg-red-600">
              <span className="ml-0.5 border-y-4 border-l-[7px] border-y-transparent border-l-white" />
            </span>
            <span className="text-xl font-semibold tracking-tighter">YouTube</span>
            <sup className="text-[10px] text-gray-400">IN</sup>
          </div>
        </div>

        <div className="hidden flex-1 items-center justify-center gap-3 md:flex">
          <form className="flex w-full max-w-xl">
            <input
              placeholder="Search"
              className="w-full rounded-l-full border border-white/20 bg-[#121212] px-4 py-2 text-base outline-none focus:border-blue-500"
            />
            <button
              type="submit"
              aria-label="Search"
              className="rounded-r-full border border-l-0 border-white/20 bg-white/10 px-5 hover:bg-white/20"
            >
              <Icon d="M11 4a7 7 0 100 14 7 7 0 000-14z M21 21l-5-5" />
            </button>
          </form>
          <button aria-label="Voice search" className="rounded-full bg-white/10 p-2.5 hover:bg-white/20">
            <Icon d="M12 3a3 3 0 00-3 3v6a3 3 0 006 0V6a3 3 0 00-3-3z M5 11a7 7 0 0014 0 M12 18v3" />
          </button>
        </div>

        <div className="flex items-center gap-3">
          <button className="flex items-center gap-2 rounded-full bg-white/10 px-4 py-2 text-sm font-medium hover:bg-white/20">
            <span className="text-xl leading-none">+</span> Create
          </button>
          <button aria-label="Notifications" className="rounded-full p-2 hover:bg-white/10">
            <Icon d="M6 16V11a6 6 0 0112 0v5l2 2H4z M10 21h4" />
          </button>
          <div className="flex h-9 w-9 items-center justify-center rounded-full bg-green-600 font-medium">H</div>
        </div>
      </header>

      {/* Sidebar */}
      <aside className="fixed bottom-0 left-0 top-14 hidden w-60 overflow-y-auto scrollbar-none bg-[#0f0f0f] px-3 pb-4 lg:block">
        <ul>
          {sidebarMain.map((item, i) => (
            <li key={item}>
              <a
                href="#"
                className={`flex items-center gap-6 rounded-xl px-3 py-2.5 text-sm ${i === 0 ? "bg-white/10" : "hover:bg-white/10"}`}
              >
                <Icon d={ICONS[item]} />
                {item}
              </a>
            </li>
          ))}
        </ul>

        <hr className="my-3 border-white/15" />
        <h3 className="px-3 py-1 text-base font-medium">Subscriptions &gt;</h3>
        <ul>
          {subscriptions.map((name) => (
            <li key={name}>
              <a href="#" className="flex items-center gap-6 rounded-xl px-3 py-2 text-sm hover:bg-white/10">
                <span className="h-6 w-6 shrink-0 rounded-full bg-linear-to-br from-indigo-500 to-pink-500" />
                <span className="truncate">{name}</span>
              </a>
            </li>
          ))}
        </ul>

        <hr className="my-3 border-white/15" />
        <h3 className="px-3 py-1 text-base font-medium">You &gt;</h3>
        <ul>
          {you.map((item) => (
            <li key={item}>
              <a href="#" className="flex items-center gap-6 rounded-xl px-3 py-2.5 text-sm hover:bg-white/10">
                <Icon d={ICONS[item]} />
                {item}
              </a>
            </li>
          ))}
        </ul>

        <hr className="my-3 border-white/15" />
        <h3 className="px-3 py-1 text-base font-medium">Explore</h3>
      </aside>

      {/* Main */}
      <main className="pt-14 lg:pl-60">
        <div className="sticky top-14 z-10 flex gap-3 overflow-x-auto bg-[#0f0f0f] px-6 py-3 scrollbar-none">
          {chips.map((chip, i) => (
            <button
              key={chip}
              className={`whitespace-nowrap rounded-lg px-3 py-1.5 text-sm font-medium ${
                i === 0 ? "bg-white text-black" : "bg-white/10 hover:bg-white/20"
              }`}
            >
              {chip}
            </button>
          ))}
        </div>

        <section className="grid grid-cols-1 gap-x-4 gap-y-8 px-6 pb-10 pt-2 sm:grid-cols-2 xl:grid-cols-3">
          {videos.map((v) => (
            <article key={v.title}>
              <div
                className={`relative flex aspect-video items-center justify-center overflow-hidden rounded-xl bg-linear-to-br p-6 text-center text-3xl font-extrabold ${v.bg} ${
                  v.dark ? "text-white" : "text-gray-900"
                }`}
              >
                {v.thumbText}
                {v.duration && (
                  <span className="absolute bottom-2 right-2 rounded bg-black/80 px-1.5 py-0.5 text-xs font-medium text-white">
                    {v.duration}
                  </span>
                )}
              </div>
              <div className="mt-3 flex gap-3">
                {!v.sponsored && (
                  <span className="h-9 w-9 shrink-0 rounded-full bg-linear-to-br from-red-500 to-orange-400" />
                )}
                <div className="min-w-0 flex-1">
                  <h2 className="line-clamp-2 text-base font-medium leading-snug">{v.title}</h2>
                  <p className="mt-1 text-sm text-gray-400">{v.channel}</p>
                  <p className="text-sm text-gray-400">
                    {v.sponsored ? (
                      <>
                        <b className="text-white">Sponsored</b> · Coursera
                      </>
                    ) : (
                      v.meta
                    )}
                  </p>
                </div>
                <button aria-label="More" className="h-8 w-8 shrink-0 self-start rounded-full text-xl hover:bg-white/10">
                  ⋮
                </button>
              </div>
            </article>
          ))}
        </section>

      </main>
    </div>
  );
}
