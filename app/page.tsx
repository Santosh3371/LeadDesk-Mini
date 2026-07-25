import LeadForm from "@/components/LeadForm";
import Footer from "@/components/Footer";
import EntryGate from "@/components/EntryGate";

export default function Home() {
  return (
    <EntryGate>
      <div className="flex min-h-full flex-1 flex-col">
        <main className="flex flex-1 items-center justify-center px-4 py-16 sm:py-24">
          <div className="animate-fade-in-up grid w-full max-w-5xl gap-12 lg:grid-cols-2 lg:items-center lg:gap-16">
            <div>
              <h1 className="bg-gradient-to-r from-indigo-600 via-purple-600 to-pink-600 bg-clip-text text-4xl font-bold tracking-tight text-transparent sm:text-5xl">
                Let&apos;s build something great together
              </h1>
              <p className="mt-4 text-lg text-gray-600">
                Tell us about your project and budget, and our team will get back to you
                with next steps.
              </p>
            </div>

            <div className="glass-panel p-6 sm:p-8">
              <LeadForm />
            </div>
          </div>
        </main>

        <Footer />
      </div>
    </EntryGate>
  );
}
