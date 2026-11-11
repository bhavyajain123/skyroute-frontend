
import { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import { QRCodeSVG } from "qrcode.react";
import { Plane, CheckCircle, Download, ArrowLeft } from "lucide-react";

import Navbar from "../components/Navbar";
import Footer from "../components/Footer";

import {
  getCheckInEligibility,
  checkInPassenger,
} from "../services/bookingService";

import "./Details.css";

interface Passenger {
  passengerId: string;
  seatNumber: string;
}

interface Eligibility {
  bookingReference: string;
  flightNumber: string;
  departureTime: string;
  opensAt: string;
  closesAt: string;
  passengers: Passenger[];
}

interface BoardingPass {
  id: string;
  boardingPassNumber: string;
  passengerName: string;
  seatNumber: string;
  checkedInAt: string;
  flightNumber: string;
  departureTime: string;
  arrivalTime: string;
  bookingReference: string;
}

export default function CheckIn() {
  const { bookingId } = useParams<{ bookingId: string }>();

  const [eligibility, setEligibility] =
    useState<Eligibility | null>(null);

  const [selectedPassenger, setSelectedPassenger] =
    useState("");

  const [boardingPass, setBoardingPass] =
    useState<BoardingPass | null>(null);

  const [verificationToken, setVerificationToken] =
    useState("");

  const [loading, setLoading] = useState(true);
  const [checkingIn, setCheckingIn] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    const loadEligibility = async () => {
      try {
        if (!bookingId) {
          throw new Error("Booking ID is missing.");
        }

        const data = await getCheckInEligibility(bookingId);

        setEligibility(data);

        if (data.passengers?.length > 0) {
          setSelectedPassenger(data.passengers[0].passengerId);
        }
      } catch (err) {
        setError(
          err instanceof Error
            ? err.message
            : "Unable to check check-in eligibility."
        );
      } finally {
        setLoading(false);
      }
    };

    loadEligibility();
  }, [bookingId]);

  const handleCheckIn = async () => {
    if (!bookingId || !selectedPassenger) {
      setError("Please select a passenger.");
      return;
    }

    try {
      setCheckingIn(true);
      setError("");

      const result = await checkInPassenger(
        bookingId,
        selectedPassenger
      );

      setBoardingPass(result.boardingPass);
      setVerificationToken(result.verificationToken);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Check-in failed. Please try again."
      );
    } finally {
      setCheckingIn(false);
    }
  };

  const formatDate = (date: string) => {
    return new Date(date).toLocaleString("en-IN", {
      dateStyle: "medium",
      timeStyle: "short",
    });
  };

  const downloadBoardingPass = () => {
    window.print();
  };

  return (
    <>
      <Navbar />

      <main className="page">
        <div className="eyebrow">SKYROUTE AIRLINES</div>

        <h1>
          Online <span>Check-in.</span>
        </h1>

        <p className="subheading">
          Complete your check-in and get your digital boarding pass.
        </p>

        <div style={{ marginBottom: "24px" }}>
          <Link to="/my-bookings">
            <ArrowLeft size={16} /> Back to My Bookings
          </Link>
        </div>

        {loading ? (
          <section className="panel">
            <p>Checking your booking eligibility...</p>
          </section>
        ) : error && !boardingPass ? (
          <section className="panel">
            <h3>Unable to continue check-in</h3>
            <p>{error}</p>
          </section>
        ) : boardingPass ? (
          <section className="panel boarding-pass">
            <div style={{ textAlign: "center" }}>
              <CheckCircle
                size={48}
                color="green"
              />

              <h2>Check-in Successful!</h2>

              <p>Your digital boarding pass is ready.</p>
            </div>

            <hr />

            <div className="boarding-pass-details">
              <p>
                <strong>Boarding Pass Number:</strong>
                <br />
                {boardingPass.boardingPassNumber}
              </p>

              <p>
                <strong>Passenger:</strong>
                <br />
                {boardingPass.passengerName}
              </p>

              <p>
                <strong>Flight:</strong>
                <br />
                {boardingPass.flightNumber}
              </p>

              <p>
                <strong>Seat:</strong>
                <br />
                {boardingPass.seatNumber}
              </p>

              <p>
                <strong>Booking Reference:</strong>
                <br />
                {boardingPass.bookingReference}
              </p>

              <p>
                <strong>Departure:</strong>
                <br />
                {formatDate(boardingPass.departureTime)}
              </p>

              <p>
                <strong>Arrival:</strong>
                <br />
                {formatDate(boardingPass.arrivalTime)}
              </p>
            </div>

            <hr />

            <div style={{ textAlign: "center", margin: "24px 0" }}>
              <h3>QR Boarding Pass</h3>

              <QRCodeSVG
                value={verificationToken}
                size={220}
                level="H"
                includeMargin
              />

              <p style={{ fontSize: "13px" }}>
                Show this QR code during boarding verification.
              </p>
            </div>


<div className="travel-information">
  <h3>Travel Information & Guidelines</h3>

  <div className="travel-info-grid">
    <div className="travel-info-card">
      <h4>🧳 Baggage Allowance</h4>
      <p>
        Cabin baggage: As per your booked fare rules.
      </p>
      <p>
        Checked baggage: As per your booked fare rules.
      </p>
      <small>
        Check your booking details for the exact baggage allowance.
      </small>
    </div>

    <div className="travel-info-card">
      <h4>🪪 Travel Documents</h4>
      <p>Carry a valid government-issued photo ID.</p>
      <p>International travellers must carry required travel documents.</p>
    </div>

    <div className="travel-info-card">
      <h4>🛫 Airport & Boarding</h4>
      <p>Check airport displays for your boarding gate.</p>
      <p>Follow the boarding time and gate-closing instructions announced by the airline.</p>
    </div>

    <div className="travel-info-card">
      <h4>🔒 Security Guidelines</h4>
      <p>Complete airport security screening.</p>
      <p>Do not carry prohibited or restricted items.</p>
    </div>

    <div className="travel-info-card">
      <h4>🎫 Ticket & Cancellation</h4>
      <p>Your ticket's fare conditions determine cancellation and rescheduling charges.</p>
      <p>Check your booking details before making changes.</p>
    </div>

    <div className="travel-info-card">
      <h4>📱 Digital Boarding Pass</h4>
      <p>Keep your QR boarding pass accessible.</p>
      <p>Present it when requested by airport or airline staff.</p>
    </div>
  </div>

  <div className="travel-notice">
    <strong>Important Notice</strong>
    <p>
      This boarding pass confirms your online check-in.
      Airport security clearance and boarding remain subject
      to airline and airport requirements.
    </p>
  </div>
</div>


            <button
              className="button"
              onClick={downloadBoardingPass}
              style={{ width: "100%" }}
            >
              <Download size={18} />
              Print / Save Boarding Pass as PDF
            </button>
          </section>
        ) : eligibility ? (
          <section className="panel">
            <h2>Booking Details</h2>

            <p>
              <strong>Booking Reference:</strong>{" "}
              {eligibility.bookingReference}
            </p>

            <p>
              <strong>Flight:</strong>{" "}
              {eligibility.flightNumber}
            </p>

            <p>
              <strong>Departure:</strong>{" "}
              {formatDate(eligibility.departureTime)}
            </p>

            <hr />

            <h3>Select Passenger</h3>

            {eligibility.passengers.map((passenger) => (
              <label
                key={passenger.passengerId}
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: "12px",
                  padding: "14px",
                  border: "1px solid #ddd",
                  borderRadius: "8px",
                  marginBottom: "12px",
                  cursor: "pointer",
                }}
              >
                <input
                  type="radio"
                  name="passenger"
                  value={passenger.passengerId}
                  checked={
                    selectedPassenger === passenger.passengerId
                  }
                  onChange={(e) =>
                    setSelectedPassenger(e.target.value)
                  }
                />

                <span>
                  Passenger seat: <strong>{passenger.seatNumber}</strong>
                </span>
              </label>
            ))}

            {error && <p style={{ color: "red" }}>{error}</p>}

            <button
              className="button"
              onClick={handleCheckIn}
              disabled={checkingIn || !selectedPassenger}
              style={{ width: "100%", marginTop: "16px" }}
            >
              {checkingIn ? (
                "Processing Check-in..."
              ) : (
                <>
                  Complete Check-in <Plane size={18} />
                </>
              )}
            </button>
          </section>
        ) : null}
      </main>

      <Footer />
    </>
  );
}
