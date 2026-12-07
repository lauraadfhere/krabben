export type AdminEditorIconName =
  | 'bold'
  | 'italic'
  | 'heading2'
  | 'heading3'
  | 'bulletList'
  | 'numberedList'
  | 'quote';

export function AdminEditorIcon({name}: {name: AdminEditorIconName}) {
  const icon = {
    bold: <path d="M7 5h6a3.5 3.5 0 0 1 0 7H7zm0 7h7a3.5 3.5 0 0 1 0 7H7z" />,
    italic: <path d="M10 5h8M6 19h8M15 5 9 19" />,
    heading2: <><path d="M4 5v14M12 5v14M4 12h8" /><text x="15" y="18" stroke="none" fill="currentColor" fontSize="11" fontWeight="700">2</text></>,
    heading3: <><path d="M4 5v14M12 5v14M4 12h8" /><text x="15" y="18" stroke="none" fill="currentColor" fontSize="11" fontWeight="700">3</text></>,
    bulletList: <><path d="M9 6h11M9 12h11M9 18h11" /><circle cx="4" cy="6" r="1" /><circle cx="4" cy="12" r="1" /><circle cx="4" cy="18" r="1" /></>,
    numberedList: <><path d="M9 6h11M9 12h11M9 18h11" /><path d="M3 5h2v3M3 11h2l-2 2h2M3 17h2v2H3" /></>,
    quote: <path d="M10 11H5V6h6v6l-4 6m12-7h-5V6h6v6l-4 6" />
  }[name];

  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      {icon}
    </svg>
  );
}
