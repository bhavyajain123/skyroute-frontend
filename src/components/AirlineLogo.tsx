export default function AirlineLogo({ name }: { name: string }) {
  return <span className="airline-logo">{name.slice(0, 1)}</span>;
}
