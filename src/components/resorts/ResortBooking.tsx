"use client";

import { useState } from "react";
import { BookingForm } from "@/components/booking/BookingForm";
import { Notice } from "@/components/shared/Notice";
import type { RoomDetail } from "@/types/resort";
import { RoomCard } from "./RoomCard";

/**
 * Accommodation list + booking form. Selecting a room card updates the form
 * (and the estimate) immediately; the form's own dropdown stays in sync.
 * `children` is extra page content shown under the room list (activities, policies).
 */
export function ResortBooking({
  resort,
  rooms,
  today,
  children,
}: {
  resort: { id: string; slug: string; display_name: string; resort_code: string };
  rooms: RoomDetail[];
  today: string;
  children?: React.ReactNode;
}) {
  const [selectedRoomId, setSelectedRoomId] = useState(rooms.length === 1 ? rooms[0].id : "");

  const selectFromCard = (id: string) => {
    setSelectedRoomId(id);
    // on narrow screens the form sits below the page content, so bring it into view
    if (window.matchMedia("(max-width: 1023px)").matches) {
      document.getElementById("booking")?.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  };

  return (
    <div className="grid gap-12 lg:grid-cols-[minmax(0,1fr)_24rem] lg:gap-14">
      <div className="min-w-0 space-y-20">
        <section aria-labelledby="accommodation-heading">
          <p className="eyebrow text-olive-600">Accommodation and pricing</p>
          <h2 id="accommodation-heading" className="mt-3 text-4xl text-forest-900">Choose where you will stay</h2>
          <div className="mt-8 space-y-6">
            {rooms.length === 0 ? (
              <Notice title="Accommodation details coming soon">
                <p>Send us an enquiry and we will share the available options for this property.</p>
              </Notice>
            ) : (
              rooms.map((room) => (
                <RoomCard
                  key={room.id}
                  room={room}
                  resortCode={resort.resort_code}
                  selected={room.id === selectedRoomId}
                  onSelect={() => selectFromCard(room.id)}
                />
              ))
            )}
          </div>
        </section>
        {children}
      </div>

      <aside id="booking" className="scroll-mt-24 lg:sticky lg:top-24 lg:self-start">
        <div className="border border-beige-300 bg-ivory-50 p-6 sm:p-7">
          <BookingForm
            resort={resort}
            rooms={rooms}
            selectedRoomId={selectedRoomId}
            onSelectRoom={setSelectedRoomId}
            today={today}
          />
        </div>
      </aside>
    </div>
  );
}
