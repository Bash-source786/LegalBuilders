import Link from "next/link";
import { createSupabaseServerClient } from "@/lib/supabase-server";
import { workedExamples } from "@/lib/seed-content";
import SiteNav from "@/components/site-nav";

export const dynamic = "force-dynamic";
export const metadata = {
  title: "Projects and tools | Precedent",
  description: "Explore public community projects and worked examples showing how legal problems can become practical prototypes.",
  alternates: { canonical: "/projects" },
  openGraph: { type: "website", title: "Projects and tools | Precedent", description: "Explore public community projects and worked examples showing how legal problems can become practical prototypes.", images: [{ url: "/opengraph-image" }] },
  twitter: { card: "summary_large_image", title: "Projects and tools | Precedent", description: "Explore public community projects and worked examples showing how legal problems can become practical prototypes.", images: ["/opengraph-image"] }
};

export default async function Projects() {
  let memberProjects: Array<{
    id: string;
    slug: string;
    name: string | null;
    description: string;
    legal_area: string;
    project_type: string;
  }> = [];
  let unavailable = false;

  try {
    const db = await createSupabaseServerClient();
    const { data, error } = await db
      .from("repositories")
      .select("id,slug,name,description,legal_area,project_type")
      .eq("visibility", "public")
      .order("updated_at", { ascending: false })
      .limit(50);
    if (error) {
      console.error("Public project directory failed", error.code);
      unavailable = true;
    } else {
      memberProjects = (data || []).filter(project => project.slug !== "casechronicle");
    }
  } catch {
    unavailable = true;
    console.error("Public project directory unavailable");
  }

  const siteUrl = (process.env.PRECEDENT_SITE_URL || "https://precedent.up.railway.app").replace(/\/$/, "");
  const structuredData = {
    "@context": "https://schema.org",
    "@type": "CollectionPage",
    name: "Projects and tools | Precedent",
    description: "Public community projects and worked examples.",
    url: siteUrl + "/projects",
    mainEntity: {
      "@type": "ItemList",
      itemListElement: [
        ...workedExamples.map((project, index) => ({
          "@type": "ListItem",
          position: index + 1,
          name: project.title,
          url: siteUrl + "/projects/" + project.slug,
        })),
        ...memberProjects.map((project, index) => ({
          "@type": "ListItem",
          position: workedExamples.length + index + 1,
          name: project.name || project.slug,
          url: siteUrl + "/project/" + project.id,
        })),
      ],
    },
  };
  return (
    <main className="public-page">
      <script type="application/ld+json" dangerouslySetInnerHTML={{__html:JSON.stringify(structuredData).replace(/</g,"\\u003c")}}/>
      <SiteNav />
      <p className="public-kicker">PROBLEM → PEOPLE → PROGRESS</p>
      <h1>Projects built from problems.</h1>
      <p className="public-lede">
        Explore public community projects alongside the founding worked examples.
        Each example uses synthetic data and explains its limits. Community projects
        are early-stage work shared by their creators, not commissioned or endorsed
        by clinics or firms.
      </p>

      <h2>Community projects</h2>
      {unavailable ? (
        <section className="public-warning" role="status">
          The public project directory is temporarily unavailable. Please try again later.
        </section>
      ) : memberProjects.length ? (
        <section className="public-grid" aria-label="Public community projects">
          {memberProjects.map(project => (
            <article className="public-card" key={project.id}>
              <span className="public-meta">COMMUNITY PROJECT · {project.legal_area}</span>
              <h2>{project.name || project.slug}</h2>
              <p>{project.description}</p>
              <span className="public-meta">{project.project_type}</span>
              <Link href={"/project/" + project.id}>Open project →</Link>
            </article>
          ))}
        </section>
      ) : (
        <section className="public-warning">
          No community projects have been published yet. Explore the worked examples below
          or <Link className="public-link" href="/problems">start with a problem brief</Link>.
        </section>
      )}

      <h2>Founding worked examples</h2>
      <p className="public-lede">
        Five worked examples using synthetic data. Each shows a problem, proposed tool,
        data used, known failure modes and the human check required.
      </p>
      <section className="public-grid" aria-label="Founding worked examples">
        {workedExamples.map(project => (
          <article className="public-card" key={project.slug}>
            <span className="public-meta">WORKED EXAMPLE · SYNTHETIC DATA</span>
            <h2>{project.title}</h2>
            <p>{project.what}</p>
            <Link href={"/projects/" + project.slug}>Open example →</Link>
          </article>
        ))}
      </section>
    </main>
  );
}
