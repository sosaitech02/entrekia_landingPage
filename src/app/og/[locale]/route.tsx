import { ImageResponse } from "next/og";
import { hasLocale } from "next-intl";
import esMessages from "../../../../messages/es.json";
import enMessages from "../../../../messages/en.json";
import { routing, type AppLocale } from "@/i18n/routing";
import { OG_IMAGE_SIZE } from "@/lib/seo";

const OG_MESSAGES: Record<AppLocale, typeof esMessages.OpenGraph> = {
  es: esMessages.OpenGraph,
  en: enMessages.OpenGraph,
};

export function generateStaticParams() {
  return routing.locales.map((locale) => ({ locale }));
}

export async function GET(
  _request: Request,
  context: RouteContext<"/og/[locale]">
) {
  const { locale } = await context.params;

  if (!hasLocale(routing.locales, locale)) {
    return new Response("Not Found", { status: 404 });
  }

  const copy = OG_MESSAGES[locale];

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: "56px 68px",
          background:
            "linear-gradient(135deg, #08294B 0%, #06315A 52%, #033B6C 100%)",
          color: "#FFFFFF",
          fontFamily: "system-ui, -apple-system, sans-serif",
          position: "relative",
        }}
      >
        {/* Top Row: Isotipo E-K + Wordmark + Corridor Pill */}
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            width: "100%",
          }}
        >
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: "18px",
            }}
          >
            <svg
              width="58"
              height="58"
              viewBox="0 0 64 64"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
            >
              <rect x="17" y="10" width="17" height="6.5" rx="1.6" fill="#FFFFFF" />
              <rect x="13" y="28.75" width="21" height="6.5" rx="1.6" fill="#FFFFFF" />
              <rect x="9" y="47.5" width="25" height="6.5" rx="1.6" fill="#FFFFFF" />
              <rect x="29.5" y="10" width="6.5" height="44" rx="1.6" fill="#FFFFFF" />
              <path
                d="M35.5 31.8L53.2 49.5C54.1 50.4 54.1 51.8 53.2 52.7L51.7 54.2C50.8 55.1 49.4 55.1 48.5 54.2L30.8 36.5L35.5 31.8Z"
                fill="#FFFFFF"
              />
              <path
                d="M30.8 27.5L48.5 9.8C49.4 8.9 50.8 8.9 51.7 9.8L53.2 11.3C54.1 12.2 54.1 13.6 53.2 14.5L35.5 32.2L30.8 27.5Z"
                fill="#F36A13"
              />
            </svg>
            <div style={{ display: "flex", flexDirection: "column" }}>
              <span
                style={{
                  fontSize: "34px",
                  fontWeight: 800,
                  letterSpacing: "-0.02em",
                  lineHeight: 1,
                }}
              >
                ENTREKIA
              </span>
              <span
                style={{
                  fontSize: "12px",
                  fontWeight: 600,
                  letterSpacing: "0.14em",
                  color: "#9FB0C7",
                  marginTop: "6px",
                }}
              >
                {copy.descriptor}
              </span>
            </div>
          </div>

          <div
            style={{
              display: "flex",
              alignItems: "center",
              padding: "10px 20px",
              borderRadius: "9999px",
              background: "rgba(243, 106, 19, 0.18)",
              border: "1px solid rgba(243, 106, 19, 0.55)",
              color: "#F5A158",
              fontSize: "17px",
              fontWeight: 700,
            }}
          >
            {copy.corridorPill}
          </div>
        </div>

        {/* Center Headline */}
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            gap: "20px",
            maxWidth: "980px",
          }}
        >
          <div
            style={{
              display: "flex",
              width: "76px",
              height: "6px",
              borderRadius: "9999px",
              background: "#F36A13",
            }}
          />
          <div
            style={{
              display: "flex",
              fontSize: "54px",
              fontWeight: 800,
              lineHeight: 1.1,
              letterSpacing: "-0.025em",
              color: "#FFFFFF",
            }}
          >
            {copy.headline}
          </div>
          <div
            style={{
              display: "flex",
              fontSize: "24px",
              fontWeight: 500,
              lineHeight: 1.4,
              color: "#CBD5E1",
            }}
          >
            {copy.subheadline}
          </div>
        </div>

        {/* Bottom Strip */}
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            borderTop: "1px solid rgba(255, 255, 255, 0.16)",
            paddingTop: "22px",
            fontSize: "18px",
            color: "#9FB0C7",
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
            <span
              style={{
                width: "12px",
                height: "12px",
                borderRadius: "9999px",
                background: "#11A1E8",
              }}
            />
            <span>{copy.bottomNote}</span>
          </div>
          <div
            style={{
              display: "flex",
              padding: "8px 18px",
              borderRadius: "8px",
              background: "#F36A13",
              color: "#FFFFFF",
              fontWeight: 700,
              fontSize: "17px",
            }}
          >
            {copy.bottomBadge}
          </div>
        </div>
      </div>
    ),
    {
      ...OG_IMAGE_SIZE,
      headers: {
        "Cache-Control":
          "public, max-age=86400, s-maxage=31536000, stale-while-revalidate=86400",
      },
    }
  );
}
