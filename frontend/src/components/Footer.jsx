import storeConfig from "../config/storeConfig";
import Logo from "./Logo";

export default function Footer() {
  const { name, description, contact, social } = storeConfig;
  const socialLinks = social.filter((item) => item.url);

  return (
    <footer className="bg-primary text-background">
      <div className="mx-auto grid max-w-7xl gap-10 px-4 py-14 sm:px-6 md:grid-cols-3 lg:px-8">
        <div>
          <Logo light />
          <p className="mt-4 max-w-xs text-sm leading-relaxed text-background/70">
            {description}
          </p>
        </div>

        <div>
          <h2 className="font-medium text-accent">Contact</h2>
          <ul className="mt-4 space-y-2 text-sm text-background/80">
            {contact.phone && (
              <li>
                <a href={`tel:${contact.phone.replace(/\s/g, "")}`} className="hover:text-accent">
                  {contact.phone}
                </a>
              </li>
            )}
            {contact.email && (
              <li>
                <a href={`mailto:${contact.email}`} className="hover:text-accent">
                  {contact.email}
                </a>
              </li>
            )}
            {contact.address && <li>{contact.address}</li>}
          </ul>
        </div>

        {socialLinks.length > 0 && (
          <div>
            <h2 className="font-medium text-accent">Follow us</h2>
            <ul className="mt-4 space-y-2 text-sm text-background/80">
              {socialLinks.map((item) => (
                <li key={item.name}>
                  <a href={item.url} target="_blank" rel="noopener noreferrer" className="hover:text-accent">
                    {item.name}
                  </a>
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>

      <div className="border-t border-background/10 px-4 py-6 text-center text-xs text-background/60">
        &copy; {new Date().getFullYear()} {name}. All rights reserved.
      </div>
    </footer>
  );
}
