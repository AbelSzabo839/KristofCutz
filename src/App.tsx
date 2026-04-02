import React, { useState, useMemo } from 'react';
import { format, addDays, startOfToday, isSunday, isBefore, startOfDay, addMinutes, parse, isSameDay } from 'date-fns';
import { hu } from 'date-fns/locale';
import { Clock, MapPin, Facebook, Scissors, CheckCircle2, ChevronRight, ChevronLeft } from 'lucide-react';
import { cn } from './lib/utils';
import { motion, AnimatePresence } from 'motion/react';

type BookingStep = 'date' | 'time' | 'details' | 'success';

interface BookingData {
  date: Date | null;
  time: string | null;
  name: string;
  phone: string;
  email: string;
}

const WORKING_HOURS_START = 8; // 8:00
const WORKING_HOURS_END = 18; // 18:00
const SLOT_DURATION = 30; // minutes

export default function App() {
  const [step, setStep] = useState<BookingStep>('date');
  const [bookingData, setBookingData] = useState<BookingData>({
    date: null,
    time: null,
    name: '',
    phone: '',
    email: '',
  });

  const today = startOfToday();
  const [currentMonth, setCurrentMonth] = useState(startOfDay(today));

  // Generate next 30 days for booking
  const availableDates = useMemo(() => {
    const dates: Date[] = [];
    for (let i = 0; i < 30; i++) {
      const date = addDays(today, i);
      if (!isSunday(date)) {
        dates.push(date);
      }
    }
    return dates;
  }, [today]);

  const availableTimes = useMemo(() => {
    if (!bookingData.date) return [];
    
    const times: string[] = [];
    let currentTime = parse(`${WORKING_HOURS_START}:00`, 'HH:mm', bookingData.date);
    const endTime = parse(`${WORKING_HOURS_END}:00`, 'HH:mm', bookingData.date);

    const now = new Date();
    const isToday = isSameDay(bookingData.date, now);

    while (isBefore(currentTime, endTime)) {
      // If it's today, only show future slots (with 1 hour buffer)
      if (!isToday || isBefore(addMinutes(now, 60), currentTime)) {
        times.push(format(currentTime, 'HH:mm'));
      }
      currentTime = addMinutes(currentTime, SLOT_DURATION);
    }
    return times;
  }, [bookingData.date]);

  const handleDateSelect = (date: Date) => {
    setBookingData({ ...bookingData, date, time: null });
    setStep('time');
  };

  const handleTimeSelect = (time: string) => {
    setBookingData({ ...bookingData, time });
    setStep('details');
  };

  const handleDetailsSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    // Here you would typically send the data to a backend
    console.log('Booking submitted:', bookingData);
    setStep('success');
  };

  const resetBooking = () => {
    setBookingData({
      date: null,
      time: null,
      name: '',
      phone: '',
      email: '',
    });
    setStep('date');
  };

  return (
    <div className="min-h-screen bg-stone-50 text-stone-900 font-sans selection:bg-amber-500/30">
      {/* Header */}
      <header className="sticky top-0 z-50 bg-white/80 backdrop-blur-md border-b border-stone-200">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Scissors className="w-6 h-6 text-amber-600" />
            <span className="font-bold text-xl tracking-tight">Kristóf Cutz</span>
          </div>
          <a
            href="https://www.facebook.com/profile.php?id=61557566101695"
            target="_blank"
            rel="noopener noreferrer"
            className="text-stone-500 hover:text-blue-600 transition-colors"
          >
            <Facebook className="w-5 h-5" />
          </a>
        </div>
      </header>

      <main>
        {/* Hero Section */}
        <section className="relative pt-20 pb-32 overflow-hidden">
          <div className="absolute inset-0 z-0">
            <img
              src="https://images.unsplash.com/photo-1585747860715-2ba37e788b70?auto=format&fit=crop&q=80&w=2074"
              alt="Barbershop interior"
              className="w-full h-full object-cover opacity-20"
              referrerPolicy="no-referrer"
            />
            <div className="absolute inset-0 bg-gradient-to-b from-stone-50/50 to-stone-50"></div>
          </div>
          
          <div className="relative z-10 max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5 }}
            >
              <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight text-stone-900 mb-6">
                Professzionális hajvágás, <br className="hidden sm:block" />
                <span className="text-amber-600">kompromisszumok nélkül.</span>
              </h1>
              <p className="text-lg sm:text-xl text-stone-600 mb-10 max-w-2xl mx-auto">
                Foglalj időpontot egyszerűen és gyorsan online a zalaegerszegi szalonunkba.
              </p>
              
              <div className="flex flex-col sm:flex-row items-center justify-center gap-4 text-sm text-stone-500 mb-12">
                <div className="flex items-center gap-2">
                  <MapPin className="w-4 h-4" />
                  <span>8900 Zalaegerszeg, Mártírok útja</span>
                </div>
                <div className="hidden sm:block w-1 h-1 rounded-full bg-stone-300"></div>
                <div className="flex items-center gap-2">
                  <Clock className="w-4 h-4" />
                  <span>H-Szo: 8:00 - 18:00</span>
                </div>
              </div>
            </motion.div>
          </div>
        </section>

        {/* Booking Section */}
        <section className="relative z-20 max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 -mt-20 pb-24">
          <div className="bg-white rounded-2xl shadow-xl shadow-stone-200/50 border border-stone-100 overflow-hidden">
            <div className="p-6 sm:p-10">
              <div className="flex items-center justify-between mb-8">
                <h2 className="text-2xl font-bold">Időpontfoglalás</h2>
                <div className="flex items-center gap-2 text-sm font-medium text-stone-400">
                  <span className={cn("transition-colors", step === 'date' && "text-amber-600")}>Dátum</span>
                  <ChevronRight className="w-4 h-4" />
                  <span className={cn("transition-colors", step === 'time' && "text-amber-600")}>Időpont</span>
                  <ChevronRight className="w-4 h-4" />
                  <span className={cn("transition-colors", step === 'details' && "text-amber-600")}>Adatok</span>
                </div>
              </div>

              <AnimatePresence mode="wait">
                {step === 'date' && (
                  <motion.div
                    key="date"
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: 20 }}
                    transition={{ duration: 0.3 }}
                  >
                    <div className="mb-4 flex items-center justify-between">
                      <h3 className="text-lg font-medium">Válassz napot</h3>
                    </div>
                    <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3">
                      {availableDates.map((date) => (
                        <button
                          key={date.toISOString()}
                          onClick={() => handleDateSelect(date)}
                          className={cn(
                            "flex flex-col items-center justify-center p-4 rounded-xl border transition-all",
                            "hover:border-amber-500 hover:bg-amber-50 hover:shadow-sm",
                            bookingData.date && isSameDay(bookingData.date, date)
                              ? "border-amber-500 bg-amber-50 text-amber-900 ring-1 ring-amber-500"
                              : "border-stone-200 bg-white text-stone-700"
                          )}
                        >
                          <span className="text-xs font-medium uppercase tracking-wider text-stone-500 mb-1">
                            {format(date, 'EEEE', { locale: hu })}
                          </span>
                          <span className="text-xl font-bold">
                            {format(date, 'MMM d.', { locale: hu })}
                          </span>
                        </button>
                      ))}
                    </div>
                  </motion.div>
                )}

                {step === 'time' && (
                  <motion.div
                    key="time"
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: 20 }}
                    transition={{ duration: 0.3 }}
                  >
                    <div className="mb-6 flex items-center justify-between">
                      <div>
                        <h3 className="text-lg font-medium">Válassz időpontot</h3>
                        <p className="text-sm text-stone-500 mt-1">
                          {bookingData.date && format(bookingData.date, 'yyyy. MMMM d., EEEE', { locale: hu })}
                        </p>
                      </div>
                      <button
                        onClick={() => setStep('date')}
                        className="text-sm font-medium text-stone-500 hover:text-stone-900 flex items-center gap-1"
                      >
                        <ChevronLeft className="w-4 h-4" /> Vissza
                      </button>
                    </div>
                    
                    {availableTimes.length > 0 ? (
                      <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-5 gap-3">
                        {availableTimes.map((time) => (
                          <button
                            key={time}
                            onClick={() => handleTimeSelect(time)}
                            className={cn(
                              "py-3 px-4 rounded-xl border font-medium transition-all text-center",
                              "hover:border-amber-500 hover:bg-amber-50 hover:shadow-sm",
                              bookingData.time === time
                                ? "border-amber-500 bg-amber-50 text-amber-900 ring-1 ring-amber-500"
                                : "border-stone-200 bg-white text-stone-700"
                            )}
                          >
                            {time}
                          </button>
                        ))}
                      </div>
                    ) : (
                      <div className="text-center py-12 bg-stone-50 rounded-xl border border-stone-200 border-dashed">
                        <Clock className="w-8 h-8 text-stone-400 mx-auto mb-3" />
                        <p className="text-stone-600 font-medium">Nincs szabad időpont erre a napra.</p>
                        <button 
                          onClick={() => setStep('date')}
                          className="mt-4 text-amber-600 font-medium hover:text-amber-700"
                        >
                          Válassz másik napot
                        </button>
                      </div>
                    )}
                  </motion.div>
                )}

                {step === 'details' && (
                  <motion.div
                    key="details"
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: 20 }}
                    transition={{ duration: 0.3 }}
                  >
                    <div className="mb-6 flex items-center justify-between">
                      <div>
                        <h3 className="text-lg font-medium">Személyes adatok</h3>
                        <p className="text-sm text-stone-500 mt-1">
                          {bookingData.date && format(bookingData.date, 'yyyy. MMMM d.', { locale: hu })} • {bookingData.time}
                        </p>
                      </div>
                      <button
                        onClick={() => setStep('time')}
                        className="text-sm font-medium text-stone-500 hover:text-stone-900 flex items-center gap-1"
                      >
                        <ChevronLeft className="w-4 h-4" /> Vissza
                      </button>
                    </div>

                    <form onSubmit={handleDetailsSubmit} className="space-y-4">
                      <div>
                        <label htmlFor="name" className="block text-sm font-medium text-stone-700 mb-1">
                          Teljes név *
                        </label>
                        <input
                          type="text"
                          id="name"
                          required
                          value={bookingData.name}
                          onChange={(e) => setBookingData({ ...bookingData, name: e.target.value })}
                          className="w-full px-4 py-3 rounded-xl border border-stone-200 focus:ring-2 focus:ring-amber-500 focus:border-amber-500 outline-none transition-all"
                          placeholder="Kovács János"
                        />
                      </div>
                      <div>
                        <label htmlFor="phone" className="block text-sm font-medium text-stone-700 mb-1">
                          Telefonszám *
                        </label>
                        <input
                          type="tel"
                          id="phone"
                          required
                          value={bookingData.phone}
                          onChange={(e) => setBookingData({ ...bookingData, phone: e.target.value })}
                          className="w-full px-4 py-3 rounded-xl border border-stone-200 focus:ring-2 focus:ring-amber-500 focus:border-amber-500 outline-none transition-all"
                          placeholder="+36 30 123 4567"
                        />
                      </div>
                      <div>
                        <label htmlFor="email" className="block text-sm font-medium text-stone-700 mb-1">
                          E-mail cím (opcionális)
                        </label>
                        <input
                          type="email"
                          id="email"
                          value={bookingData.email}
                          onChange={(e) => setBookingData({ ...bookingData, email: e.target.value })}
                          className="w-full px-4 py-3 rounded-xl border border-stone-200 focus:ring-2 focus:ring-amber-500 focus:border-amber-500 outline-none transition-all"
                          placeholder="pelda@email.com"
                        />
                      </div>
                      
                      <div className="pt-4">
                        <button
                          type="submit"
                          className="w-full bg-stone-900 text-white font-medium py-4 rounded-xl hover:bg-stone-800 transition-colors focus:ring-4 focus:ring-stone-200"
                        >
                          Foglalás véglegesítése
                        </button>
                      </div>
                    </form>
                  </motion.div>
                )}

                {step === 'success' && (
                  <motion.div
                    key="success"
                    initial={{ opacity: 0, scale: 0.95 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ duration: 0.4 }}
                    className="text-center py-8"
                  >
                    <div className="w-16 h-16 bg-green-100 text-green-600 rounded-full flex items-center justify-center mx-auto mb-6">
                      <CheckCircle2 className="w-8 h-8" />
                    </div>
                    <h3 className="text-2xl font-bold mb-2">Sikeres foglalás!</h3>
                    <p className="text-stone-600 mb-8 max-w-md mx-auto">
                      Kedves {bookingData.name}, szeretettel várunk {bookingData.date && format(bookingData.date, 'yyyy. MMMM d.', { locale: hu })}-n {bookingData.time} órakor a szalonban.
                    </p>
                    
                    <div className="bg-stone-50 rounded-xl p-6 mb-8 text-left max-w-sm mx-auto">
                      <h4 className="font-medium text-stone-900 mb-4 border-b border-stone-200 pb-2">Foglalás részletei</h4>
                      <div className="space-y-3 text-sm">
                        <div className="flex justify-between">
                          <span className="text-stone-500">Dátum:</span>
                          <span className="font-medium">{bookingData.date && format(bookingData.date, 'yyyy. MM. dd.', { locale: hu })}</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-stone-500">Időpont:</span>
                          <span className="font-medium">{bookingData.time}</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-stone-500">Szolgáltatás:</span>
                          <span className="font-medium">Férfi hajvágás (30 perc)</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-stone-500">Helyszín:</span>
                          <span className="font-medium text-right">8900 Zalaegerszeg,<br/>Mártírok útja</span>
                        </div>
                      </div>
                    </div>

                    <button
                      onClick={resetBooking}
                      className="text-amber-600 font-medium hover:text-amber-700 transition-colors"
                    >
                      Új időpont foglalása
                    </button>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer className="bg-stone-900 text-stone-400 py-12 border-t border-stone-800">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 md:grid-cols-3 gap-8">
          <div>
            <div className="flex items-center gap-2 text-white mb-4">
              <Scissors className="w-5 h-5 text-amber-500" />
              <span className="font-bold text-lg tracking-tight">Kristóf Cutz</span>
            </div>
            <p className="text-sm mb-4">
              Professzionális férfi fodrászat Zalaegerszeg szívében.
            </p>
            <a
              href="https://www.facebook.com/profile.php?id=61557566101695"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 text-sm hover:text-white transition-colors"
            >
              <Facebook className="w-4 h-4" /> Facebook oldalunk
            </a>
          </div>
          
          <div>
            <h4 className="text-white font-medium mb-4">Kapcsolat</h4>
            <ul className="space-y-3 text-sm">
              <li className="flex items-start gap-3">
                <MapPin className="w-4 h-4 mt-0.5 shrink-0" />
                <span>8900 Zalaegerszeg,<br />Mártírok útja</span>
              </li>
              {/* Add phone number if available, otherwise omit */}
            </ul>
          </div>
          
          <div>
            <h4 className="text-white font-medium mb-4">Nyitvatartás</h4>
            <ul className="space-y-2 text-sm">
              <li className="flex justify-between">
                <span>Hétfő - Péntek:</span>
                <span className="text-white">8:00 - 18:00</span>
              </li>
              <li className="flex justify-between">
                <span>Szombat:</span>
                <span className="text-white">8:00 - 18:00</span>
              </li>
              <li className="flex justify-between">
                <span>Vasárnap:</span>
                <span className="text-stone-500">Zárva</span>
              </li>
            </ul>
          </div>
        </div>
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 mt-12 pt-8 border-t border-stone-800 text-sm text-center">
          <p>&copy; {new Date().getFullYear()} Kristóf Cutz. Minden jog fenntartva.</p>
        </div>
      </footer>
    </div>
  );
}
