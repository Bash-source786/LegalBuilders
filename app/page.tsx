import HomeClient from "./home-client";

// Keep the route server-rendered and isolate browser interactions in the client component.
export default function HomePage() {
  return <HomeClient />;
}
