import { LoaderCircle } from 'lucide-react';
export default function Loader() {
  return (
    <div className="loader">
      <LoaderCircle className="spin" /> Finding your next journey...
    </div>
  );
}
