export function SiteFooter({ recipe = false }: { recipe?: boolean }) {
  return (
    <footer className="footer">
      <div className="wrap footrow">
        <div>
          SPICE KARAVAN<br />
          <small>Handcrafted · Small Batch · Heritage Spice Blends</small>
        </div>
        <div>
          Alberta, Canada · Recipes always free<br />
          <small>
            {recipe
              ? "Product images show packaging concepts. Pouch weights vary by blend."
              : "Pouch images are packaging concepts."}
          </small>
        </div>
      </div>
    </footer>
  );
}
