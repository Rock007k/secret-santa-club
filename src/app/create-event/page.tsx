import React from "react";
import { SiteHeader } from "@/components/layout/SiteHeader";
import { SnowfallBackdrop } from "@/components/animations/SnowfallBackdrop";
import { CreateEventForm } from "@/components/events/CreateEventForm";

export const metadata = {
  title: "Create Your Christmas Event",
};

export default function CreateEventPage() {
  return (
    <div className="relative min-h-screen bg-christmas-night text-[#F8F3E8]">
      <SnowfallBackdrop snowCount={20} goldParticles={10} />
      <SiteHeader showCreateButton={false} />

      <main className="relative z-10 mx-auto max-w-5xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="text-center max-w-2xl mx-auto mb-10">
          <p className="text-xs uppercase tracking-[0.22em] text-[#D8B66A]">
            Host a Celebration
          </p>
          <h1 className="mt-2 font-serif text-4xl sm:text-5xl font-semibold text-white">
            Create Your Christmas Event
          </h1>
          <p className="mt-3 text-sm sm:text-base text-[#F8F3E8]/75">
            Set the dates, gift budget, and festive welcome message. You will receive an instant invitation link for your guests and a private admin console.
          </p>
        </div>

        <CreateEventForm />
      </main>
    </div>
  );
}
