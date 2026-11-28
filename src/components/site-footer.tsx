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
              ? "Product images show display concepts; launch packaging will be 100 g pouches."
              : "Our product images are packaging concepts."}
          </small>
        </div>
      </div>
    </footer>
  );
}
