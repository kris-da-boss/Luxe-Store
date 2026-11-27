import { Link } from "react-router-dom";
import storeConfig from "../config/storeConfig";
import Logo from "./Logo";
import SocialIcon from "./SocialIcon";

export default function Footer() {
  const { name, description, contact, social } = storeConfig;
  // Only social links that have a url are shown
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
                <a href={`mailto:${contact.email}`} className="break-all hover:text-accent">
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
            <ul className="mt-4 flex gap-3">
              {socialLinks.map((item) => (
                <li key={item.name}>
                  <a
                    href={item.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={`${name} on ${item.name}`}
                    className="flex h-11 w-11 items-center justify-center rounded-full border border-background/20 text-background/80 transition-colors hover:border-accent hover:text-accent"
                  >
                    <SocialIcon name={item.name} />
                  </a>
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>

      <div className="flex flex-wrap items-center justify-center gap-x-4 gap-y-1 border-t border-background/10 px-4 py-6 text-xs text-background/60">
        <span>
          &copy; {new Date().getFullYear()} {name}. All rights reserved.
        </span>
        <Link to="/privacy" className="underline underline-offset-4 hover:text-accent">
          Privacy policy
        </Link>
      </div>
    </footer>
  );
}
