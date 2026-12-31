import HomeClient from "./home-client";

export const metadata = {
  title: "Precedent — A place to build what law needs next",
  description: "A problem-first legal-building community. Explore legal problems, practical guides and worked examples, or contribute a carefully tested project.",
  alternates: { canonical: "/" },
};

export default function Home() {
  return <HomeClient />;
}
