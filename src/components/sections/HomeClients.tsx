import Image from "next/image";
import { CLIENTS } from "@/data/homeContent";

/** Home, the last block above the footer: the companies that use FEN1 (the list is in data/homeContent.ts). */
export default function HomeClients() {
  if (CLIENTS.items.length === 0) return null;
  return (
    <div id="clients" className="page-sec">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="sec-head text-center mx-auto">
          <h2 className="sec-title">{CLIENTS.title}</h2>
        </div>
        <ul className="client-row">
          {CLIENTS.items.map((c) => (
            <li key={c.name} className="client-card">
              <Image src={c.logo} alt={c.alt} width={c.width} height={c.height} sizes="14rem" quality={90} />
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
