import Link from "next/link";

export function Footer() {
  return (
    <footer className="bg-white border-t border-border mt-12">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          <div>
            <h3 className="text-lg font-bold text-primary mb-3">Nutinme</h3>
            <p className="text-sm text-text-secondary">
              Zimbabwe&apos;s online marketplace. Buy and sell anything from
              electronics to property, all in one place.
            </p>
          </div>
          <div>
            <h4 className="font-semibold mb-3">Categories</h4>
            <ul className="space-y-2 text-sm text-text-secondary">
              <li>
                <Link href="/category/electronics" className="hover:text-primary">
                  Electronics
                </Link>
              </li>
              <li>
                <Link href="/category/vehicles" className="hover:text-primary">
                  Vehicles
                </Link>
              </li>
              <li>
                <Link href="/category/property" className="hover:text-primary">
                  Property
                </Link>
              </li>
              <li>
                <Link href="/category/fashion" className="hover:text-primary">
                  Fashion
                </Link>
              </li>
            </ul>
          </div>
          <div>
            <h4 className="font-semibold mb-3">Popular Cities</h4>
            <ul className="space-y-2 text-sm text-text-secondary">
              <li>
                <Link href="/search?city=Harare" className="hover:text-primary">
                  Harare
                </Link>
              </li>
              <li>
                <Link href="/search?city=Bulawayo" className="hover:text-primary">
                  Bulawayo
                </Link>
              </li>
              <li>
                <Link href="/search?city=Mutare" className="hover:text-primary">
                  Mutare
                </Link>
              </li>
              <li>
                <Link href="/search?city=Gweru" className="hover:text-primary">
                  Gweru
                </Link>
              </li>
            </ul>
          </div>
          <div>
            <h4 className="font-semibold mb-3">About</h4>
            <ul className="space-y-2 text-sm text-text-secondary">
              <li>
                <Link href="/about" className="hover:text-primary">
                  About Nutinme
                </Link>
              </li>
              <li>
                <Link href="/safety" className="hover:text-primary">
                  Safety Tips
                </Link>
              </li>
              <li>
                <Link href="/terms" className="hover:text-primary">
                  Terms of Service
                </Link>
              </li>
              <li>
                <Link href="/privacy" className="hover:text-primary">
                  Privacy Policy
                </Link>
              </li>
            </ul>
          </div>
        </div>
        <div className="border-t border-border mt-8 pt-6 text-center text-sm text-text-secondary">
          <p>&copy; {new Date().getFullYear()} Nutinme. Made with love in Zimbabwe.</p>
        </div>
      </div>
    </footer>
  );
}
