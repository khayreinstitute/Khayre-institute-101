import { useMemo, useState } from 'react';
import {
  ArrowRight,
  Calendar,
  CheckCircle2,
  Clock,
  Mail,
  MapPin,
  MessageSquare,
  Phone,
  User,
  Video,
} from 'lucide-react';
import type { Booking, Consultant, Language, PaymentMethod, PublicBookingSlot } from '../types';
import { ImageWithFallback } from './ImageWithFallback';
import { PageBanner } from './PageBanner';

interface BookingPageProps {
  consultants: Consultant[];
  existingBookings: (Booking | PublicBookingSlot)[];
  lang: Language;
  enabledPaymentMethods?: PaymentMethod[];
  onBookingCreated: (booking: Booking) => void;
}

const TIME_SLOTS = ['09:00', '11:00', '14:00', '16:00'];
const DEFAULT_PAYMENT_METHODS: PaymentMethod[] = [
  'EVC Plus',
  'Zaad',
  'Sahal',
  'E-Dahab',
  'Mastercard / Visa',
];

export function BookingPage({
  consultants,
  existingBookings,
  lang,
  enabledPaymentMethods,
  onBookingCreated,
}: BookingPageProps) {
  const paymentMethods =
    enabledPaymentMethods && enabledPaymentMethods.length > 0
      ? enabledPaymentMethods
      : DEFAULT_PAYMENT_METHODS;
  const [selectedConsultantId, setSelectedConsultantId] = useState<string>(
    consultants[0]?.id || ''
  );
  const [date, setDate] = useState<string>(() => {
    const d = new Date();
    d.setDate(d.getDate() + 2);
    return d.toISOString().split('T')[0];
  });
  const [timeSlot, setTimeSlot] = useState<string>('09:00');
  const [format, setFormat] = useState<'Online / Zoom' | 'Toos / In-person'>('Online / Zoom');
  const [clientName, setClientName] = useState('');
  const [clientPhone, setClientPhone] = useState('');
  const [clientEmail, setClientEmail] = useState('');
  const [notes, setNotes] = useState('');
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>(paymentMethods[0]);
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [confirmedBooking, setConfirmedBooking] = useState<Booking | null>(null);

  const selectedConsultant = useMemo(
    () => consultants.find((c) => c.id === selectedConsultantId) || consultants[0],
    [consultants, selectedConsultantId]
  );

  const bookedSlotsForDate = useMemo(() => {
    return new Set(
      existingBookings
        .filter(
          (b) =>
            b.consultantId === selectedConsultantId &&
            b.date === date &&
            b.status !== 'La Baajiyay'
        )
        .map((b) => b.timeSlot)
    );
  }, [existingBookings, selectedConsultantId, date]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    if (!selectedConsultant) return;

    if (!clientName.trim() || clientPhone.trim().length < 7 || !clientEmail.includes('@')) {
      setErrorMsg(
        lang === 'so'
          ? 'Fadlan geli magacaaga, lambarka taleefanka, iyo email sax ah.'
          : 'Please enter your full name, valid phone number, and email.'
      );
      return;
    }

    if (bookedSlotsForDate.has(timeSlot)) {
      setErrorMsg(
        lang === 'so'
          ? 'Saacaddan hore ayaa loo ballansaday. Fadlan dooro saacad kale.'
          : 'This time slot is already booked. Please choose another.'
      );
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch('/api/bookings', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          consultantId: selectedConsultant.id,
          consultantName: selectedConsultant.name,
          date,
          timeSlot,
          format,
          clientName,
          clientPhone,
          clientEmail,
          notes,
          paymentMethod,
          amount: selectedConsultant.fee,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setErrorMsg(data.error || 'Ballanta lama kaydin karin.');
      } else {
        setConfirmedBooking(data as Booking);
        onBookingCreated(data as Booking);
      }
    } catch {
      setErrorMsg('Xiriirka server-ka ayaa go’ay. Fadlan dib u isku day.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="max-w-[1200px] mx-auto px-4 sm:px-6 py-8 sm:py-10 space-y-10">
      <PageBanner
        title={lang === 'so' ? 'Ballanso La-taliye (Book a Consultation)' : 'Book a Consultation'}
        subtitle={
          lang === 'so'
            ? 'Hel talo khubaro — la kulan injineerada iyo cilmi-baadhayaasha beeraha (Online/Zoom ama Toos)'
            : 'Get expert advice — book a personalized session with our agricultural specialists'
        }
      />

      {/* 1. Consultants Directory */}
      <section className="space-y-5">
        <h2 className="font-display text-xl font-bold text-[#102016]">
          {lang === 'so' ? '01. Dooro Khabiirka Beeraha' : '01. Choose Your Specialist'}
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {consultants.map((c) => {
            const active = c.id === selectedConsultantId;
            return (
              <div
                key={c.id}
                onClick={() => {
                  setSelectedConsultantId(c.id);
                  setConfirmedBooking(null);
                }}
                className={`rounded-2xl border p-6 flex flex-col justify-between space-y-5 transition-colors cursor-pointer ${
                  active
                    ? 'bg-[#EBF5EC] border-[#1B5E20]'
                    : 'bg-white border-[#E2EAE4] hover:border-[#81C784]'
                }`}
              >
                <div className="space-y-4">
                  <div className="flex items-center gap-4">
                    <div className="w-16 h-16 rounded-xl overflow-hidden border border-[#E2EAE4] shrink-0">
                      <ImageWithFallback
                        src={c.image}
                        alt={c.name}
                        className="w-full h-full object-cover"
                        aspectClass="aspect-square"
                      />
                    </div>
                    <div className="min-w-0">
                      <h3 className="font-display text-base font-bold text-[#102016] truncate">
                        {c.name}
                      </h3>
                      <p className="text-xs font-medium text-[#2E7D32]">{c.specialty}</p>
                      <p className="text-xs text-[#4A5D50] mt-0.5 tabular-nums">
                        {c.experienceYears} {lang === 'so' ? 'Sano oo Khibrad ah' : 'Years Exp.'}
                      </p>
                    </div>
                  </div>
                  <p className="text-sm text-[#4A5D50] leading-relaxed">{c.bio}</p>
                </div>

                <div className="pt-4 border-t border-[#E2EAE4] flex items-center justify-between gap-2">
                  <span className="font-display text-lg font-bold text-[#1B5E20] tabular-nums">
                    ${c.fee}{' '}
                    <span className="text-xs font-normal text-[#4A5D50]">
                      / {lang === 'so' ? 'Kulan' : 'Session'}
                    </span>
                  </span>
                  <span
                    className={`px-3 py-1.5 text-xs font-semibold rounded-lg ${
                      active
                        ? 'bg-[#1B5E20] text-white'
                        : 'bg-[#F8FAF9] text-[#102016] border border-[#E2EAE4]'
                    }`}
                  >
                    {active
                      ? lang === 'so'
                        ? 'La Doortay'
                        : 'Selected'
                      : lang === 'so'
                      ? 'Dooro'
                      : 'Select'}
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* 2. Booking Form matching Screen 6 */}
      <section className="bg-white border border-[#E2EAE4] rounded-2xl p-6 sm:p-8">
        {confirmedBooking ? (
          <div className="max-w-2xl mx-auto py-6 space-y-6">
            <div className="flex items-center gap-3 text-[#1B5E20]">
              <CheckCircle2 className="w-7 h-7 shrink-0" />
              <div>
                <h2 className="font-display text-2xl font-bold text-[#102016]">
                  {lang === 'so' ? 'Ballantaada Waa la Xaqiijiyay!' : 'Consultation Confirmed!'}
                </h2>
                <p className="text-sm text-[#4A5D50]">
                  {lang === 'so'
                    ? `Farriin xaqiijin ah (Email & SMS) ayaa loo diray ${confirmedBooking.clientEmail} iyo ${confirmedBooking.clientPhone}.`
                    : `Confirmation details sent to ${confirmedBooking.clientEmail} and ${confirmedBooking.clientPhone}.`}
                </p>
              </div>
            </div>

            <div className="bg-[#F8FAF9] border border-[#E2EAE4] rounded-xl p-6 grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
              <div>
                <span className="text-xs text-[#4A5D50] block">Tixraaca Ballanta (Ref)</span>
                <span className="font-mono font-semibold text-[#1B5E20]">
                  {confirmedBooking.referenceCode}
                </span>
              </div>
              <div>
                <span className="text-xs text-[#4A5D50] block">Khabiirka</span>
                <span className="font-semibold text-[#102016]">
                  {confirmedBooking.consultantName}
                </span>
              </div>
              <div>
                <span className="text-xs text-[#4A5D50] block">Taariikhda & Saacadda</span>
                <span className="font-mono font-medium text-[#102016] tabular-nums">
                  {confirmedBooking.date} · {confirmedBooking.timeSlot}
                </span>
              </div>
              <div>
                <span className="text-xs text-[#4A5D50] block">Qaabka Kulanka</span>
                <span className="font-medium text-[#102016]">{confirmedBooking.format}</span>
              </div>
              <div>
                <span className="text-xs text-[#4A5D50] block">Habka Lacag-bixinta</span>
                <span className="font-medium text-[#102016]">
                  {confirmedBooking.paymentMethod} (${confirmedBooking.amount})
                </span>
              </div>
              <div>
                <span className="text-xs text-[#4A5D50] block">Xaaladda</span>
                <span className="font-semibold text-[#1B5E20]">{confirmedBooking.status}</span>
              </div>
            </div>

            <button
              type="button"
              onClick={() => {
                setConfirmedBooking(null);
                setNotes('');
              }}
              className="px-5 py-2.5 text-sm font-semibold text-white bg-[#1B5E20] hover:bg-[#2E7D32] rounded-lg cursor-pointer"
            >
              {lang === 'so' ? 'Samee Ballan Kale' : 'Book Another Session'}
            </button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="grid grid-cols-1 lg:grid-cols-12 gap-8">
            <div className="lg:col-span-6 space-y-6">
              <h2 className="font-display text-xl font-bold text-[#102016]">
                {lang === 'so'
                  ? '02. Taariikhda, Saacadda & Qaabka Kulanka'
                  : '02. Schedule & Format'}
              </h2>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-medium text-[#4A5D50] mb-1.5">
                    {lang === 'so' ? 'Taariikhda Kulanka' : 'Preferred Date'}
                  </label>
                  <div className="relative">
                    <Calendar className="w-4 h-4 text-[#4A5D50] absolute left-3 top-1/2 -translate-y-1/2" />
                    <input
                      type="date"
                      required
                      min={new Date().toISOString().split('T')[0]}
                      value={date}
                      onChange={(e) => setDate(e.target.value)}
                      className="w-full pl-9 pr-3 py-2.5 text-sm border border-[#E2EAE4] rounded-lg focus:outline-none focus:border-[#1B5E20] font-mono tabular-nums"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-medium text-[#4A5D50] mb-1.5">
                    {lang === 'so' ? 'Qaabka Kulanka' : 'Meeting Format'}
                  </label>
                  <div className="grid grid-cols-2 gap-2">
                    <button
                      type="button"
                      onClick={() => setFormat('Online / Zoom')}
                      className={`flex items-center justify-center gap-1.5 px-3 py-2.5 text-xs font-medium rounded-lg border cursor-pointer ${
                        format === 'Online / Zoom'
                          ? 'bg-[#EBF5EC] border-[#1B5E20] text-[#1B5E20]'
                          : 'bg-white border-[#E2EAE4] text-[#4A5D50]'
                      }`}
                    >
                      <Video className="w-3.5 h-3.5" />
                      <span>Zoom</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setFormat('Toos / In-person')}
                      className={`flex items-center justify-center gap-1.5 px-3 py-2.5 text-xs font-medium rounded-lg border cursor-pointer ${
                        format === 'Toos / In-person'
                          ? 'bg-[#EBF5EC] border-[#1B5E20] text-[#1B5E20]'
                          : 'bg-white border-[#E2EAE4] text-[#4A5D50]'
                      }`}
                    >
                      <MapPin className="w-3.5 h-3.5" />
                      <span>Toos</span>
                    </button>
                  </div>
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-[#4A5D50] mb-2">
                  {lang === 'so' ? 'Dooro Saacadda (EAT)' : 'Select Time Slot'}
                </label>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                  {TIME_SLOTS.map((slot) => {
                    const isTaken = bookedSlotsForDate.has(slot);
                    const isSelected = timeSlot === slot && !isTaken;
                    return (
                      <button
                        key={slot}
                        type="button"
                        disabled={isTaken}
                        onClick={() => setTimeSlot(slot)}
                        className={`flex items-center justify-center gap-1.5 py-2.5 px-3 text-xs font-mono font-medium rounded-lg border transition-colors ${
                          isTaken
                            ? 'bg-neutral-100 border-[#E2EAE4] text-neutral-400 line-through cursor-not-allowed'
                            : isSelected
                            ? 'bg-[#1B5E20] border-[#1B5E20] text-white cursor-pointer'
                            : 'bg-white border-[#E2EAE4] text-[#102016] hover:border-[#1B5E20] cursor-pointer'
                        }`}
                      >
                        <Clock className="w-3.5 h-3.5" />
                        <span>{slot}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-[#4A5D50] mb-2">
                  {lang === 'so'
                    ? 'Habka Lacag-bixinta La-talinta'
                    : 'Consultation Payment Method'}
                </label>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                  {paymentMethods.map((pm) => (
                    <button
                      key={pm}
                      type="button"
                      onClick={() => setPaymentMethod(pm)}
                      className={`px-3 py-2 text-xs font-medium rounded-lg border text-left cursor-pointer ${
                        paymentMethod === pm
                          ? 'border-[#1B5E20] bg-[#EBF5EC] text-[#1B5E20]'
                          : 'border-[#E2EAE4] text-[#4A5D50] hover:border-[#81C784]'
                      }`}
                    >
                      {pm}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <div className="lg:col-span-6 space-y-5">
              <h2 className="font-display text-xl font-bold text-[#102016]">
                {lang === 'so' ? '03. Xogtaada & Baahida Beerta' : '03. Your Contact Details'}
              </h2>

              <div>
                <label className="block text-xs font-medium text-[#4A5D50] mb-1">
                  {lang === 'so' ? 'Magacaaga' : 'Your Name'}
                </label>
                <div className="relative">
                  <User className="w-4 h-4 text-[#4A5D50] absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    required
                    value={clientName}
                    onChange={(e) => setClientName(e.target.value)}
                    placeholder="Maxamed Cali Yuusuf"
                    className="w-full pl-9 pr-3 py-2.5 text-sm border border-[#E2EAE4] rounded-lg focus:outline-none focus:border-[#1B5E20]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-medium text-[#4A5D50] mb-1">
                    {lang === 'so' ? 'Telefoonka' : 'Phone Number'}
                  </label>
                  <div className="relative">
                    <Phone className="w-4 h-4 text-[#4A5D50] absolute left-3 top-1/2 -translate-y-1/2" />
                    <input
                      type="tel"
                      required
                      value={clientPhone}
                      onChange={(e) => setClientPhone(e.target.value)}
                      placeholder="906775440"
                      className="w-full pl-9 pr-3 py-2.5 text-sm border border-[#E2EAE4] rounded-lg focus:outline-none focus:border-[#1B5E20]"
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#4A5D50] mb-1">Email</label>
                  <div className="relative">
                    <Mail className="w-4 h-4 text-[#4A5D50] absolute left-3 top-1/2 -translate-y-1/2" />
                    <input
                      type="email"
                      required
                      value={clientEmail}
                      onChange={(e) => setClientEmail(e.target.value)}
                      placeholder="magaca@example.com"
                      className="w-full pl-9 pr-3 py-2.5 text-sm border border-[#E2EAE4] rounded-lg focus:outline-none focus:border-[#1B5E20]"
                    />
                  </div>
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-[#4A5D50] mb-1">
                  {lang === 'so' ? 'Faahfaahinta Baahidaada' : 'Your Message'}
                </label>
                <div className="relative">
                  <MessageSquare className="w-4 h-4 text-[#4A5D50] absolute left-3 top-3" />
                  <textarea
                    rows={3}
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    placeholder={
                      lang === 'so'
                        ? 'Sheeg cabbirka beerta, dalagga, iyo caqabadda aad rabto in lagala taliyo...'
                        : 'Describe your farm size, crop type, and consultation goals...'
                    }
                    className="w-full pl-9 pr-3 py-2.5 text-sm border border-[#E2EAE4] rounded-lg focus:outline-none focus:border-[#1B5E20]"
                  />
                </div>
              </div>

              {errorMsg && (
                <p className="text-xs font-medium text-red-700 bg-red-50 border border-red-200 rounded-lg px-3 py-2">
                  {errorMsg}
                </p>
              )}

              <div className="pt-2 flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-t border-[#E2EAE4]">
                <div>
                  <span className="text-xs text-[#4A5D50] block">{selectedConsultant?.name}</span>
                  <span className="font-display text-xl font-bold text-[#1B5E20] tabular-nums">
                    ${selectedConsultant?.fee ?? 35}
                  </span>
                </div>
                <button
                  type="submit"
                  disabled={submitting}
                  className="inline-flex items-center justify-center gap-2 px-6 py-3 text-sm font-semibold text-white bg-[#1B5E20] hover:bg-[#2E7D32] disabled:opacity-60 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <span>
                    {submitting
                      ? lang === 'so'
                        ? 'Waa la kaydinayaa...'
                        : 'Confirming...'
                      : lang === 'so'
                      ? 'Xaqiiji Ballanta'
                      : 'Book Now'}
                  </span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          </form>
        )}
      </section>
    </div>
  );
}
