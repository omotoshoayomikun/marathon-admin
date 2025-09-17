// src/Admin/pages/Booking/CreateBooking.jsx
import React, { useState } from "react";
import Card from "../../../components/form/Card";
import BookCardComponent from "../../components/BookCardComponent";
import { HiPlus, HiMinus } from "react-icons/hi2";

import "react-date-range/dist/styles.css"; // main style file
import "react-date-range/dist/theme/default.css"; // theme css file

import { DateRange } from "react-date-range";
import { Button } from "../../../components/form/Buttons";
import { Input } from "../../../components/form/Input";
import BookingSummary from "../../components/BookingSummary";

function CreateBooking() {
  // Date range
  const [date, setDate] = useState([
    {
      startDate: new Date(),
      endDate: new Date(),
      key: "selection",
    },
  ]);

  // Contact values
  const [values, setValues] = useState({
    firstName: "",
    lastName: "",
    email: "",
    phone: "",
  });

  // Guest counts
  const [guests, setGuests] = useState({
    adults: 1,
    children: 0,
  });

  // Selected room (index or id depending on BookCardComponent implementation)
  const [selectedRoomIndex, setSelectedRoomIndex] = useState(null);

  // Sample room cards count (keeps same UI as before)
  const roomCardCount = 4;
  const roomCards = Array.from({ length: roomCardCount }, (_, i) => ({
    id: `room-${i + 1}`,
    title: `Room ${i + 1}`,
  }));

  const inputs = [
    {
      id: 1,
      name: "firstName",
      type: "text",
      label: "First Name",
    },
    {
      id: 2,
      name: "lastName",
      type: "text",
      label: "Last Name",
    },
    {
      id: 3,
      name: "phone",
      type: "tel",
      label: "Phone Number",
    },
    {
      id: 4,
      name: "email",
      type: "email",
      label: "Email",
    },
  ];

  const handleInput = (e) => {
    const { name, value } = e.target;
    setValues((prev) => ({ ...prev, [name]: value }));
  };

  // Guest increment / decrement
  const updateGuest = (type, delta) => {
    setGuests((prev) => {
      const next = { ...prev, [type]: Math.max(0, prev[type] + delta) };
      // ensure at least 1 adult
      if (type !== "adults" && next.adults < 1) next.adults = 1;
      if (type === "adults" && next.adults < 1) next.adults = 1;
      return next;
    });
  };

  const handleCancelGuests = () => {
    setGuests({ adults: 1, children: 0 });
  };

  const handleApplyGuests = () => {
    // in a fuller implementation, you'd close a dropdown or validate; here we just keep state
    // Optionally show a toast or inline message
    console.log("Guest selection applied:", guests);
  };

  const handleSelectRoom = (index) => {
    setSelectedRoomIndex(index === selectedRoomIndex ? null : index);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    // Prepare booking payload
    const payload = {
      room: selectedRoomIndex !== null ? roomCards[selectedRoomIndex] : null,
      dateRange: { start: date[0].startDate, end: date[0].endDate },
      guests,
      contact: values,
    };

    // Simple front-end validation
    if (!payload.room) {
      alert("Please select a room type.");
      return;
    }
    if (!values.firstName || !values.lastName) {
      alert("Please provide full contact name.");
      return;
    }

    // TODO: send to API
    console.log("Create booking payload:", payload);
    alert("Booking payload logged to console (replace with API call).");

    // Reset form (optional)
    // setSelectedRoomIndex(null);
    // setGuests({ adults: 1, children: 0 });
    // setValues({ firstName: "", lastName: "", email: "", phone: "" });
  };

  return (
    <div className="w-full overflow-x-hidden pt-10 relative px-4 md:px-6">
      <div className="flex flex-col md:flex-row gap-6">
        {/* Left: Main card form (full width on mobile, ~2/3 on md+) */}
        <div className="w-full md:w-2/3">
          <Card headTitle="Create Booking" styles={{ width: "100%" }}>
            <form onSubmit={handleSubmit} className="space-y-8">
              {/* STEP 1 - Select Room Type */}
              <section aria-labelledby="step-1" className="pl-4 pr-4 md:pl-9 md:pr-9 pb-2">
                <div className="flex items-start gap-4">
                  <div className="booking-step__number shrink-0">
                    <span className="inline-flex items-center justify-center w-8 h-8 rounded-full bg-gray-200 text-gray-800 font-semibold">
                      1
                    </span>
                  </div>
                  <div className="flex-1">
                    <div className="mt-1 mb-2 text-lg font-bold">Select Room type</div>
                    <p className="text-sm text-gray-600">Select the type of room you want to book for customers</p>
                  </div>
                </div>

                <div className="mt-5">
                  <div className="flex gap-4 overflow-x-auto pb-2">
                    {roomCards.map((card, idx) => (
                      <button
                        key={card.id}
                        type="button"
                        onClick={() => handleSelectRoom(idx)}
                        aria-pressed={selectedRoomIndex === idx}
                        className={`flex-shrink-0 p-0 rounded-lg border ${
                          selectedRoomIndex === idx ? "border-dotted border-4 border-pink-500" : "border-gray-200"
                        } bg-white shadow-sm`}
                      >
                        <div className="p-4">
                          {/* Keep using BookCardComponent; wrap to detect clicks */}
                          <BookCardComponent selected={selectedRoomIndex === idx} index={idx} />
                        </div>
                        <div className="px-4 pb-4">
                          <div className="mt-2 text-sm font-semibold">{card.title}</div>
                        </div>
                      </button>
                    ))}
                  </div>
                </div>
              </section>

              {/* STEP 2 - Date range */}
              <section aria-labelledby="step-2" className="pl-4 pr-4 md:pl-9 md:pr-9 pb-2">
                <div className="flex items-start gap-4">
                  <div className="booking-step__number shrink-0">
                    <span className="inline-flex items-center justify-center w-8 h-8 rounded-full bg-gray-200 text-gray-800 font-semibold">
                      2
                    </span>
                  </div>
                  <div className="flex-1">
                    <div className="mt-1 mb-2 text-lg font-bold">Select check in and check out date</div>
                    <p className="text-sm text-gray-600">Choose when you want the customer to checkin and checkout</p>
                  </div>
                </div>

                <div className="mt-4">
                  <div className="max-w-full">
                    <DateRange
                      editableDateInputs={true}
                      moveRangeOnFirstSelection={false}
                      ranges={date}
                      onChange={(item) => setDate([item.selection])}
                      className="date-range rounded-md shadow-sm"
                    />
                  </div>
                </div>
              </section>

              {/* STEP 3 - Guests */}
              <section aria-labelledby="step-3" className="pl-4 pr-4 md:pl-9 md:pr-9 pb-2">
                <div className="flex items-start gap-4">
                  <div className="booking-step__number shrink-0">
                    <span className="inline-flex items-center justify-center w-8 h-8 rounded-full bg-gray-200 text-gray-800 font-semibold">
                      3
                    </span>
                  </div>
                  <div className="flex-1">
                    <div className="mt-1 mb-2 text-lg font-bold">Select Guest</div>
                    <p className="text-sm text-gray-600">Select the number of guest</p>
                  </div>
                </div>

                <div className="mt-4">
                  <div className="flex flex-col gap-4">
                    {/* Adults */}
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-4">
                        <span className="text-[17px] w-[100px] font-medium">Adults</span>
                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => updateGuest("adults", -1)}
                            className="guest-oprator inline-flex items-center justify-center w-9 h-9 rounded bg-gray-100"
                            aria-label="Decrease adults"
                          >
                            <HiMinus />
                          </button>
                          <input
                            type="text"
                            readOnly
                            className="guest-op-input text-center text-[17px] w-12"
                            value={guests.adults}
                            aria-label="Adults count"
                          />
                          <button
                            type="button"
                            onClick={() => updateGuest("adults", 1)}
                            className="guest-oprator inline-flex items-center justify-center w-9 h-9 rounded bg-gray-100"
                            aria-label="Increase adults"
                          >
                            <HiPlus />
                          </button>
                        </div>
                      </div>
                    </div>

                    {/* Children */}
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-4">
                        <span className="text-[17px] w-[100px] font-medium">Children</span>
                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => updateGuest("children", -1)}
                            className="guest-oprator inline-flex items-center justify-center w-9 h-9 rounded bg-gray-100"
                            aria-label="Decrease children"
                          >
                            <HiMinus />
                          </button>
                          <input
                            type="text"
                            readOnly
                            className="guest-op-input text-center text-[17px] w-12"
                            value={guests.children}
                            aria-label="Children count"
                          />
                          <button
                            type="button"
                            onClick={() => updateGuest("children", 1)}
                            className="guest-oprator inline-flex items-center justify-center w-9 h-9 rounded bg-gray-100"
                            aria-label="Increase children"
                          >
                            <HiPlus />
                          </button>
                        </div>
                      </div>
                    </div>

                    {/* Actions */}
                    <div className="flex gap-3 justify-end w-full pt-1">
                      <Button
                        text="Cancel"
                        handleClick={handleCancelGuests}
                        styles={{
                          backgroundColor: "transparent",
                          color: "#000",
                          paddingTop: "10px",
                          paddingBottom: "10px",
                        }}
                      />
                      <Button
                        text="Apply"
                        handleClick={handleApplyGuests}
                        styles={{
                          backgroundColor: "#d81b60",
                          paddingTop: "10px",
                          paddingBottom: "10px",
                          color: "#fff",
                        }}
                      />
                    </div>
                  </div>
                </div>
              </section>

              {/* STEP 4 - Contact Info */}
              <section aria-labelledby="step-4" className="pl-4 pr-4 md:pl-9 md:pr-9 pb-2">
                <div className="flex items-start gap-4">
                  <div className="booking-step__number shrink-0">
                    <span className="inline-flex items-center justify-center w-8 h-8 rounded-full bg-gray-200 text-gray-800 font-semibold">
                      4
                    </span>
                  </div>
                  <div className="flex-1">
                    <div className="mb-2 text-lg font-bold">Contact Info</div>
                    <p className="text-sm text-gray-600">Input your information to reach you</p>
                  </div>
                </div>

                <div className="mt-4 grid grid-cols-1 md:grid-cols-2 gap-x-6 gap-y-4">
                  {inputs.map((input) => (
                    <div key={input.id}>
                      <Input
                        {...input}
                        value={values[input.name]}
                        onChange={handleInput}
                        className="w-full"
                      />
                    </div>
                  ))}
                </div>

                <div className="mt-6 w-full flex justify-center">
                  <Button
                    text="Submit"
                    type="submit"
                    styles={{
                      width: "300px",
                      fontSize: "20px",
                      borderRadius: 5,
                      marginRight: "auto",
                      marginLeft: "auto",
                    }}
                  />
                </div>
              </section>
            </form>
          </Card>
        </div>

        {/* Right: Booking summary (full width on mobile stacks below) */}
        <div className="w-full md:w-1/3">
          <BookingSummary
            // pass booking preview props if BookingSummary accepts them
            room={selectedRoomIndex !== null ? roomCards[selectedRoomIndex] : null}
            dateRange={{ start: date[0].startDate, end: date[0].endDate }}
            guests={guests}
            contact={values}
          />
        </div>
      </div>
    </div>
  );
}

export default CreateBooking;
