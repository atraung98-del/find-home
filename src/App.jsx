import React, { useMemo, useState } from "react";
import { Phone, Search, Sun, Moon, ArrowRight } from "lucide-react";
import "./styles.css";
// =====================================================
// CURATED JAPAN PROPERTY IMAGE POOL
// =====================================================

const JAPAN_PROPERTY_IMAGES = [
  "https://images.unsplash.com/photo-1502005229762-cf1b2da7c5d6",
  "https://images.unsplash.com/photo-1568605114967-8130f3a36994",
  "https://images.unsplash.com/photo-1572120360610-d971b9d7767c",
  "https://images.unsplash.com/photo-1600585154340-be6161a56a0c",
  "https://images.unsplash.com/photo-1582268611958-ebfd161ef9cf",
  "https://images.unsplash.com/photo-1554995207-c18c203602cb"
];

function getJapanPropertyImage(index) {
  const base = JAPAN_PROPERTY_IMAGES[index % JAPAN_PROPERTY_IMAGES.length];
  return `${base}?auto=format&fit=crop&w=1200&q=80`;
}

// =====================================================
// DATA + LOGIC (UNCHANGED)
// =====================================================

const PREFECTURES = [
  "Hokkaido","Aomori","Iwate","Miyagi","Akita","Yamagata","Fukushima",
  "Ibaraki","Tochigi","Gunma","Saitama","Chiba","Tokyo","Kanagawa",
  "Niigata","Toyama","Ishikawa","Fukui","Yamanashi","Nagano",
  "Gifu","Shizuoka","Aichi","Mie","Shiga","Kyoto","Osaka","Hyogo","Nara","Wakayama",
  "Tottori","Shimane","Okayama","Hiroshima","Yamaguchi",
  "Tokushima","Kagawa","Ehime","Kochi",
  "Fukuoka","Saga","Nagasaki","Kumamoto","Oita","Miyazaki","Kagoshima","Okinawa"
];

function calculateJapaneseMortgage(propertyPrice) {
  const downPaymentRate = 0.1;
  const annualInterestRate = 0.017;
  const years = 35;
  const downPayment = propertyPrice * downPaymentRate;
  const loanAmount = propertyPrice - downPayment;
  const months = years * 12;
  const monthlyRate = annualInterestRate / 12;
  const monthlyPayment =
    (loanAmount * monthlyRate) /
    (1 - Math.pow(1 + monthlyRate, -months));
  const price1LDK = Math.round(propertyPrice * 0.004);
  const price3LDK = Math.round(propertyPrice * 0.0075);
  return { monthlyPayment: Math.round(monthlyPayment), price1LDK, price3LDK };
}

const MAIN_TOWNS = ["Central", "Minami", "Kita"];
const SMALL_TOWNS = ["Higashi", "Nishi", "Sakura", "Midori"];

function generateAddress(pref, area, branch, seed) {
  const postal = `〒${100 + (seed % 900)}-${1000 + (seed % 9000)}`;
  const block = `${1 + (seed % 5)}-${1 + (seed % 20)}-${branch}`;
  return `${postal} ${pref} ${area} ${block}`;
}

function generateLoans() {
  return PREFECTURES.flatMap((pref, prefIndex) => {
    const basePrice = 18000000 + prefIndex * 60000;

    const mainTownLoans = MAIN_TOWNS.flatMap((town, townIndex) =>
      Array.from({ length: 2 }).map((_, branchIndex) => {
        const priceSeed = basePrice + townIndex * 400000 + branchIndex * 250000;
        const globalIndex = prefIndex * 20 + townIndex * 5 + branchIndex;
        return {
          prefecture: pref,
          agencyNameJp: `${pref}${town}住宅ローン支店${branchIndex + 1}`,
          agencyNameEn: `${pref} ${town} Housing Loan Branch ${branchIndex + 1}`,
          companyType: "地方住宅金融",
          phoneNumber: `0${prefIndex + 10}-${townIndex}${branchIndex}${prefIndex}-00`,
          address: generateAddress(pref, town, branchIndex + 1, globalIndex),
          imageUrl: getJapanPropertyImage(globalIndex),
          plan: calculateJapaneseMortgage(priceSeed)
        };
      })
    );

    const smallTownLoans = SMALL_TOWNS.flatMap((town, townIndex) =>
      Array.from({ length: 2 }).map((_, branchIndex) => {
        const priceSeed = basePrice - 900000 + townIndex * 200000 + branchIndex * 150000;
        const globalIndex = prefIndex * 50 + townIndex * 10 + branchIndex;
        return {
          prefecture: pref,
          agencyNameJp: `${pref}${town}アパートローン支店${branchIndex + 1}`,
          agencyNameEn: `${pref} ${town} Apartment Loan Branch ${branchIndex + 1}`,
          companyType: "地方小規模金融",
          phoneNumber: `0${prefIndex + 20}-${townIndex}${branchIndex}${prefIndex}-11`,
          address: generateAddress(pref, town, branchIndex + 1, globalIndex + 100),
          imageUrl: getJapanPropertyImage(globalIndex + 100),
          plan: calculateJapaneseMortgage(priceSeed)
        };
      })
    );

    return [...mainTownLoans, ...smallTownLoans];
  });
}

const LOANS = generateLoans();

function sortByMonthly(loans) {
  return [...loans].sort((a, b) => a.plan.monthlyPayment - b.plan.monthlyPayment);
}

function formatCurrency(value) {
  return Number(value).toLocaleString("ja-JP");
}

console.assert(PREFECTURES.length === 47, "There must be 47 prefectures.");
console.assert(LOANS.length > 47, "Loan dataset should be expanded.");

// =====================================================
// COMPONENT WITH SEPARATE LANDING + LISTING PAGE
// =====================================================

export default function JapanHomeLoanApp() {
  const [searchQuery, setSearchQuery] = useState("");
  const [openPrefecture, setOpenPrefecture] = useState(null);
  const [darkMode, setDarkMode] = useState(true);
  const [page, setPage] = useState("home");

  // Automatically open first prefecture when entering listing page
  React.useEffect(() => {
    if (page === "listing" && !openPrefecture) {
      setOpenPrefecture(PREFECTURES[0]);
    }
  }, [page, openPrefecture]);

  const theme = {
    background: darkMode ? "#0f172a" : "#f9fafb",
    card: darkMode ? "#1e293b" : "#ffffff",
    text: darkMode ? "white" : "#0f172a",
    subText: darkMode ? "#94a3b8" : "#64748b"
  };

  const filteredPrefectures = useMemo(() => {
    if (!searchQuery) return PREFECTURES;
    return PREFECTURES.filter((pref) =>
      pref.toLowerCase().includes(searchQuery.toLowerCase()) ||
      LOANS.some(
        (loan) =>
          loan.prefecture === pref &&
          (loan.agencyNameJp.includes(searchQuery) ||
            loan.agencyNameEn.toLowerCase().includes(searchQuery.toLowerCase()))
      )
    );
  }, [searchQuery]);

  const togglePrefecture = (pref) => {
    setOpenPrefecture((prev) => (prev === pref ? null : pref));
  };

  // =========================
  // LANDING PAGE
  // =========================

  if (page === "home") {
    return (
      <div style={{ minHeight: "100vh", background: theme.background, color: theme.text }}>
        <div style={{ padding: "120px 20px", textAlign: "center" }}>
          <h1 style={{ fontSize: "48px", fontWeight: 800, marginBottom: "20px" }}>
            Japan Home Loan Marketplace
          </h1>
          <p style={{ fontSize: "18px", color: theme.subText, marginBottom: "40px" }}>
            Discover and compare 600+ housing & apartment loan agencies across Japan
          </p>

          <button
            onClick={() => setPage("listing")}
            style={{
              padding: "16px 28px",
              fontSize: "16px",
              borderRadius: "50px",
              border: "none",
              cursor: "pointer",
              background: "#2563eb",
              color: "white",
              display: "inline-flex",
              alignItems: "center",
              gap: "10px"
            }}
          >
            Explore Agencies <ArrowRight size={18} />
          </button>
        </div>
      </div>
    );
  }

  // =========================
  // LISTING PAGE
  // =========================

  return (
    <div style={{ minHeight: "100vh", background: theme.background, color: theme.text, padding: "40px 20px" }}>
      <div style={{ maxWidth: "1200px", margin: "0 auto" }}>
        <div style={{ display: "flex", justifyContent: "space-between", marginBottom: "30px" }}>
          <button onClick={() => setPage("home")} style={{ background: "transparent", border: "none", color: theme.subText, cursor: "pointer" }}>
            ← Back to Home
          </button>
          <button onClick={() => setDarkMode(!darkMode)} style={{ background: theme.card, border: "none", padding: "8px 12px", borderRadius: "8px" }}>
            {darkMode ? <Sun size={16} /> : <Moon size={16} />}
          </button>
        </div>

        <div style={{ marginBottom: "30px" }}>
          <div style={{ display: "flex", alignItems: "center", background: theme.card, padding: "12px 16px", borderRadius: "12px" }}>
            <Search size={16} />
            <input
              placeholder="Search prefecture or agency..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              style={{ flex: 1, marginLeft: "10px", border: "none", outline: "none", background: "transparent", color: theme.text }}
            />
          </div>
        </div>

        {(filteredPrefectures.length ? filteredPrefectures : PREFECTURES).map((pref) => {
          const agencies = sortByMonthly(LOANS.filter((l) => l.prefecture === pref));
          const isOpen = openPrefecture === pref;

          return (
            <div key={pref} style={{ marginBottom: "20px", background: theme.card, borderRadius: "12px" }}>
              <div
                onClick={() => togglePrefecture(pref)}
                style={{ padding: "16px 20px", display: "flex", justifyContent: "space-between", cursor: "pointer" }}
              >
                <span style={{ fontWeight: 600 }}>{pref}</span>
                <span style={{ fontSize: "13px", color: theme.subText }}>{agencies.length} Agencies</span>
              </div>

              {isOpen && (
                  <div>
                    <div style={{ padding: "20px", display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(260px, 1fr))", gap: "20px" }}>
                      {agencies.map((loan, idx) => (
                        <div key={idx} style={{ background: darkMode ? "#0f172a" : "#f1f5f9", borderRadius: "12px", overflow: "hidden" }}>
                          <img src={loan.imageUrl} alt="property" style={{ width: "100%", height: "160px", objectFit: "cover" }} />
                          <div style={{ padding: "16px" }}>
                            <div style={{ fontWeight: 600 }}>{loan.agencyNameJp}</div>
                            <div style={{ fontSize: "12px", color: theme.subText }}>{loan.agencyNameEn}</div>
                            <div style={{ fontSize: "12px", margin: "6px 0" }}>{loan.address}</div>

                            <div style={{ fontSize: "13px" }}>
                              <div style={{ display: "flex", justifyContent: "space-between" }}>
                                <span>1LDK</span>
                                <strong>¥{formatCurrency(loan.plan.price1LDK)}</strong>
                              </div>
                              <div style={{ display: "flex", justifyContent: "space-between", marginTop: "6px" }}>
                                <span>3LDK</span>
                                <strong>¥{formatCurrency(loan.plan.price3LDK)}</strong>
                              </div>
                            </div>

                            <div style={{ fontSize: "12px", marginTop: "8px", opacity: 0.8 }}>
                              Mortgage: ¥{formatCurrency(loan.plan.monthlyPayment)} / month
                            </div>

                            <div style={{ marginTop: "8px", display: "flex", alignItems: "center", gap: "6px" }}>
                              <Phone size={14} /> {loan.phoneNumber}
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
