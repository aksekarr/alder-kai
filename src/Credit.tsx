export const email = "avi.sekarr@outlook.com";
export const profiles = [
  ["LinkedIn", "https://www.linkedin.com/in/avi-ravisekara-99123784/"],
  ["GitHub", "https://github.com/aksekarr"],
];

export function Credit() {
  return (
    <div className="project-credit">
      <strong>Created by Avi Ravisekara</strong>
      <a href={"mailto:" + email}>Email</a>
      {profiles.map(([label, url]) => (
        <a key={label} href={url} target="_blank" rel="noopener noreferrer">
          {label} ↗
        </a>
      ))}
    </div>
  );
}
