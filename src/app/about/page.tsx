import type { Metadata } from "next";
import { Layout } from "@/components/layout/layout";
import { JsonLd } from "@/components/seo/JsonLd";
import { siteConfig } from "@/lib/siteConfig";

export const metadata: Metadata = {
  title: "About",
  description:
    "Sherif Alghali's travel blog. Honest notes and lessons from 26 countries and territories around the world.",
  alternates: {
    canonical: "/about/",
  },
};

export default function About() {
  return (
    <Layout>
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "AboutPage",
          mainEntity: {
            "@type": "Person",
            "@id": siteConfig.author.id,
            name: siteConfig.author.name,
            url: `${siteConfig.url}/about/`,
            image: siteConfig.author.image,
            description:
              "Sherif Alghali is a traveler and writer sharing honest notes, city guides, and practical tips from around the world.",
            sameAs: siteConfig.author.sameAs,
          },
        }}
      />

      <div className="max-w-3xl mx-auto space-y-8">
        <div className="text-center py-6">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={siteConfig.author.image}
            alt="Sherif Alghali"
            width={112}
            height={112}
            className="mx-auto mb-4 h-28 w-28 rounded-full object-cover ring-2 ring-brand-100"
          />
          <h1 className="text-4xl font-bold mb-3 text-stone-900">About</h1>
          <p className="text-xl text-stone-600">Honest notes from the road</p>
        </div>

        <div className="prose prose-lg prose-stone max-w-none">
          <p>
            Welcome to my travel blog. I&apos;m{" "}
            <strong>Sherif Alghali</strong>, and so far I&apos;ve traveled to{" "}
            <strong>26 countries and territories</strong>. This is my way of
            sharing those memories, along with a few things I&apos;ve learned
            along the way.
          </p>
          <p>
            This blog is a collection of stories from old adventures, places I
            haven&apos;t shared before, and new journeys as they happen. My hope
            is that travelers of all types can benefit from it in some way.
          </p>
          <p>
            I hit a lot of the famous places and sights, but every now and then
            I wander off the beaten path to see what else is out there. You
            won&apos;t find sponsored posts or polished itineraries here. These
            are just my notes on what a place was actually like to visit, what I
            got wrong, and what I&apos;d do differently next time.
          </p>
          <p>
            In between trips, I work as an IT professional. You can learn about
            that side of my life at{" "}
            <a href={siteConfig.author.website} className="text-brand-700 hover:text-brand-800">
              sherifalghali.com
            </a>
            . Thanks for reading.
          </p>
        </div>

        <div className="bg-white p-8 rounded-xl border border-stone-200">
          <h2 className="text-lg font-semibold mb-3 text-stone-900">
            Find me elsewhere
          </h2>
          <p className="text-stone-600 mb-4">
            This is my travel corner of the internet. You can also find Sherif
            Alghali here:
          </p>
          <ul className="flex flex-wrap gap-x-6 gap-y-2 list-none p-0 m-0">
            <li>
              <a
                href={siteConfig.author.website}
                className="text-brand-700 hover:text-brand-800 font-medium"
                rel="me"
              >
                sherifalghali.com
              </a>
            </li>
            <li>
              <a
                href={siteConfig.author.linkedin}
                target="_blank"
                rel="me noopener noreferrer"
                className="text-brand-700 hover:text-brand-800 font-medium"
              >
                LinkedIn
              </a>
            </li>
            <li>
              <a
                href={siteConfig.author.youtube}
                target="_blank"
                rel="me noopener noreferrer"
                className="text-brand-700 hover:text-brand-800 font-medium"
              >
                YouTube
              </a>
            </li>
            <li>
              <a
                href={siteConfig.author.github}
                target="_blank"
                rel="me noopener noreferrer"
                className="text-brand-700 hover:text-brand-800 font-medium"
              >
                GitHub
              </a>
            </li>
            <li>
              <a
                href={siteConfig.author.bluesky}
                target="_blank"
                rel="me noopener noreferrer"
                className="text-brand-700 hover:text-brand-800 font-medium"
              >
                Bluesky
              </a>
            </li>
            <li>
              <a
                href={siteConfig.author.gravatar}
                target="_blank"
                rel="me noopener noreferrer"
                className="text-brand-700 hover:text-brand-800 font-medium"
              >
                Gravatar
              </a>
            </li>
          </ul>
        </div>
      </div>
    </Layout>
  );
}
