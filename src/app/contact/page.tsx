import type { Metadata } from "next";
import { Layout } from "@/components/layout/layout";
import { MdEmail } from "react-icons/md";
import { siteConfig } from "@/lib/siteConfig";

export const metadata: Metadata = {
  title: "Contact",
  description:
    "Get in touch with Random Travel Notes. Questions, tips, or just to say hello.",
  alternates: {
    canonical: "/contact/",
  },
};

export default function Contact() {
  return (
    <Layout>
      <div className="max-w-2xl mx-auto text-center py-12 space-y-8">
        <div>
          <h1 className="text-4xl font-bold mb-3 text-stone-900">Get in touch</h1>
          <p className="text-xl text-stone-600">
            Questions, tips, or a place I should visit next?
          </p>
        </div>

        <div className="bg-white p-8 rounded-xl shadow-sm border border-stone-200">
          <MdEmail className="w-8 h-8 text-brand-600 mb-4 mx-auto" />
          <h2 className="text-2xl font-bold mb-3 text-stone-900">Email me</h2>
          <p className="text-stone-600 mb-4">
            I read everything and love hearing where people are headed.
          </p>
          <a
            href={`mailto:${siteConfig.author.email}`}
            className="text-brand-700 hover:text-brand-800 hover:underline text-lg font-semibold"
          >
            {siteConfig.author.email}
          </a>
        </div>
      </div>
    </Layout>
  );
}
