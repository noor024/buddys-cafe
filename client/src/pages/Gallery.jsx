import SectionTitle from "../components/SectionTitle";

const photos = [
  ["Cafe interior", "https://images.unsplash.com/photo-1495474472287-4d71bcdd2085?auto=format&fit=crop&w=1000&q=80"],
  ["Coffee", "https://images.unsplash.com/photo-1498804103079-a6351b050096?auto=format&fit=crop&w=1000&q=80"],
  ["Friends", "https://images.unsplash.com/photo-1529156069898-49953e39b3ac?auto=format&fit=crop&w=1000&q=80"],
  ["Fresh food", "https://images.unsplash.com/photo-1547592180-85f173990554?auto=format&fit=crop&w=1000&q=80"],
  ["Cafe table", "https://images.unsplash.com/photo-1501339847302-ac426a4a7cbb?auto=format&fit=crop&w=1000&q=80"],
  ["Dessert", "https://images.unsplash.com/photo-1551024601-bec78aea704b?auto=format&fit=crop&w=1000&q=80"]
];

export default function Gallery() {
  return (
    <main>
      <section className="page-banner"><div className="container"><span className="eyebrow light">GALLERY</span><h1>Good food looks good.</h1><p>Replace these demo images with Buddy Cafe's actual photos.</p></div></section>
      <section className="section"><div className="container">
        <SectionTitle title="Inside Buddy Cafe" text="A visual collection of food, coffee and café moments." />
        <div className="gallery-grid">{photos.map(([title, src]) => <figure key={title}><img src={src} alt={title} /><figcaption>{title}</figcaption></figure>)}</div>
      </div></section>
    </main>
  );
}