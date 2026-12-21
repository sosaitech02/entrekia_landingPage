import createMiddleware from "next-intl/middleware";
import { routing } from "./i18n/routing";

export default createMiddleware(routing);

export const config = {
  matcher: [
    "/((?!api|_next|_vercel|scrollytelling|images|opengraph-image|twitter-image|icon\\.svg|robots\\.txt|sitemap\\.xml|.*\\..*).*)",
  ],
};
