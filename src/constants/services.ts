import {
  siApple,
  siDiscord,
  siTwitch,
  siZoom,
  siHbo,
  siGoogle,
  siCrunchyroll,
  siPatreon,
  siDuolingo,
  siVercel,
  siSupabase,
  siClaude,
  siSpotify,
  siNetflix,
  siFigma,
  siGithub,
  siNotion,
  siYoutube,
  siDropbox,
} from "simple-icons";
export const logos = [
  siSpotify,
  siNetflix,
  siFigma,
  siNotion,
  siYoutube,
  siDropbox,
  siGithub,
  siApple,
  siDiscord,
  siTwitch,
  siZoom,
  siHbo,
  siGoogle,
  siCrunchyroll,
  siPatreon,
  siDuolingo,
  siVercel,
  siSupabase,
  siClaude,
];

export function serviceIndex(name: string) {
  const normalized = name
    .trim()
    .toLowerCase()
    .replace(/[._-]+/g, " ");
  return logos.findIndex(
    ({ title }) =>
      normalized === title.toLowerCase() ||
      normalized.startsWith(title.toLowerCase() + " "),
  );
}
