import {
  siSpotify,
  siNetflix,
  siFigma,
  siGithub,
  siNotion,
  siYoutube,
  siDropbox,
} from "simple-icons";
const logos = [
  siSpotify,
  siNetflix,
  siFigma,
  siNotion,
  siYoutube,
  siDropbox,
  siGithub,
];
export function Brand({ name }: { name: string }) {
  const i = logos.findIndex(
    (l) => l.title.toLowerCase() === name.toLowerCase(),
  );
  const logo = logos[i];
  return (
    <span
      aria-hidden="true"
      className={
        "grid size-10 shrink-0 place-items-center rounded-xl font-bold " +
        ([
          "bg-black text-green-400",
          "bg-black text-red-600",
          "bg-black",
          "bg-white ring-1 ring-gray-200",
          "bg-white text-red-600 ring-1 ring-gray-200",
          "bg-blue-600 text-white",
          "bg-black text-white",
        ][i] || "bg-orange-100 text-orange-800")
      }
    >
      {i === 2 ? (
        <svg width="17" height="26" viewBox="0 0 20 30">
          <path fill="#f24e1e" d="M10 0H5a5 5 0 000 10h5Z" />
          <path fill="#ff7262" d="M10 0h5a5 5 0 010 10h-5Z" />
          <path fill="#a259ff" d="M10 10H5a5 5 0 000 10h5Z" />
          <circle fill="#1abcfe" cx="15" cy="15" r="5" />
          <path fill="#0acf83" d="M10 20H5a5 5 0 105 5Z" />
        </svg>
      ) : logo ? (
        <svg width="25" viewBox="0 0 24 24" fill="currentColor">
          <path d={logo.path} />
        </svg>
      ) : (
        name[0].toUpperCase()
      )}
    </span>
  );
}
