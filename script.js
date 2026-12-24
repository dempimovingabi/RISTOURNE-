const STORAGE_KEY = "rebate_tshisangilu_V1";
const BACKUP_KEY = "rebate_tshisangilu_backup_V1";

let etat = {
    rencontreActuelle: {
        date: "2026-08-22",
        beneficiaire: "",
        president: "",
        tresorier: "",
        fraisCaisseFC: 10000,
        fraisCaisseUSD: 0,
        fraisAdminFC: 5000,
        fraisAdminUSD: 0,
        membres: []
    },
    historique: [],
    archives: [],
    membres: [],
    securite: {
        username: "admin",
        password: "rebate2026",
        question: "Quelle est la ville du groupe ?",
        reponse: "kananga",
        codeSecours: "REBATE-RESET"
    }
};

const listeMembresBase = [];

function toSafeNumber(val) {
    if (val === "" || val === null || val === undefined) return 0;
    const n = parseFloat(String(val).replace(/\s/g, "").replace(/,/g, "."));
    return Number.isFinite(n) && n > 0 ? n : 0;
}

function afficherEcran(id) {
    document.querySelectorAll(".ecran").forEach(e => e.classList.remove("active"));
    const el = document.getElementById(id);
    if (el) el.classList.add("active");
    window.scrollTo(0, 0);
}

/* MENU HAMBURGER */
function ouvrirMenuHamburger() {
    const u = sessionStorage.getItem("rebate_session") || etat.securite.username;
    const du = document.getElementById("drawerUser");
    if (du) du.textContent = "👤 " + u;
    document.getElementById("menuHamburger")?.classList.add("active");
    document.getElementById("menuOverlay")?.classList.add("active");
}

function fermerMenuHamburger() {
    document.getElementById("menuHamburger")?.classList.remove("active");
    document.getElementById("menuOverlay")?.classList.remove("active");
}

function naviguerDepuisMenu(cible, tabId) {
    fermerMenuHamburger();
    if (cible === "accueil") retourAccueil();
    else allerVersApp(cible, tabId);
}

/* ŒIL MOT DE PASSE */
function basculerOeil(inputId, btn) {
    const input = document.getElementById(inputId);
    if (!input) return;
    if (input.type === "password") {
        input.type = "text";
        if (btn) btn.textContent = "🙈";
    } else {
        input.type = "password";
        if (btn) btn.textContent = "👁️";
    }
}

function fermerModal(id) {
    document.getElementById(id)?.classList.remove("active");
}

/* ÉTAT RÉSEAU */
function majStatutConnexion() {
    const online = navigator.onLine;
    const badge = document.getElementById("badgeConnexionAccueil");
    if (badge) {
        badge.textContent = online ? "🌐 En ligne" : "📴 Hors ligne";
        badge.className = online ? "badge-online" : "badge-offline";
    }
}

window.addEventListener("online", majStatutConnexion);
window.addEventListener("offline", majStatutConnexion);
window.addEventListener("beforeunload", () => sauvegarderSansAlerte());
document.addEventListener("visibilitychange", () => { if (document.hidden) sauvegarderSansAlerte(); });
document.addEventListener("keydown", e => {
    if (e.key === "Escape") {
        fermerMenuHamburger();
        fermerModal("modalSecurite");
        fermerModal("modalOublie");
    }
});

window.onload = function() {
    afficherEcran("ecran-splash");
    init();
    majStatutConnexion();
    setTimeout(() => {
        const s = sessionStorage.getItem("rebate_session");
        if (s) {
            document.getElementById("accueilUsername").textContent = s;
            afficherEcran("ecran-accueil");
            afficherAccueil();
        } else {
            afficherEcran("ecran-login");
        }
    }, 1800);
};

function seConnecter(e) {
    e.preventDefault();
    const u = document.getElementById("loginUsername").value.trim();
    const p = document.getElementById("loginPassword").value;
    const err = document.getElementById("loginErreur");
    if (!u || !p) { err.textContent = "❌ Remplissez tous les champs."; err.classList.add("active"); return; }
    if (u === etat.securite.username && p === etat.securite.password) {
        sessionStorage.setItem("rebate_session", u);
        document.getElementById("accueilUsername").textContent = u;
        err.classList.remove("active");
        document.getElementById("loginPassword").value = "";
        sauvegarderSansAlerte();
        afficherEcran("ecran-accueil");
        afficherAccueil();
    } else {
        err.textContent = "❌ Identifiants incorrects.";
        err.classList.add("active");
        document.getElementById("loginPassword").value = "";
    }
}

function seDeconnecter() {
    if (!confirm("🚪 Se déconnecter ?")) return;
    sauvegarderSansAlerte();
    sessionStorage.removeItem("rebate_session");
    document.getElementById("loginUsername").value = "";
    document.getElementById("loginPassword").value = "";
    document.getElementById("loginErreur").classList.remove("active");
    afficherEcran("ecran-login");
}

function afficherAccueil() {
    const d = document.getElementById("accueilDate");
    if (d) d.textContent = new Date().toLocaleDateString("fr-FR", { weekday: "long", year: "numeric", month: "long", day: "numeric" });
    document.getElementById("accueilMembres").textContent = etat.membres.length;
    document.getElementById("accueilRencontres").textContent = etat.historique.length;
    document.getElementById("accueilDettes").textContent = etat.membres.reduce((s, m) => s + (m.detteFC || 0), 0).toLocaleString();
    const s = document.getElementById("soldeFC");
    document.getElementById("accueilSolde").textContent = s ? s.textContent : "0";
    const p = etat.membres.find(m => m.totalRecuFC === 0);
    document.getElementById("accueilProchain").textContent = p ? "👤 " + p.nom : "➕ Ajoutez des membres";
    majStatutConnexion();
}

function allerVersApp(ongletId, tabId) {
    afficherEcran("ecran-app");
    document.querySelectorAll(".tab-btn").forEach(t => t.classList.remove("active"));
    document.querySelectorAll(".onglet").forEach(o => o.classList.remove("active"));
    const tab = document.getElementById(tabId);
    if (tab) tab.classList.add("active");
    const ong = document.getElementById(ongletId);
    if (ong) ong.classList.add("active");
    if (ongletId === "onglet-membres") afficherMembres();
    if (ongletId === "onglet-historique") afficherHistorique();
    if (ongletId === "onglet-archives") afficherArchives();
    if (ongletId === "onglet-stats") afficherStats();
    if (ongletId === "onglet-parametres") majInfosParametres();
}

function retourAccueil() { afficherEcran("ecran-accueil"); afficherAccueil(); }

function ouvrirOnglet(id, btn) {
    document.querySelectorAll(".onglet").forEach(o => o.classList.remove("active"));
    document.querySelectorAll(".tab-btn").forEach(b => b.classList.remove("active"));
    document.getElementById(id).classList.add("active");
    btn.classList.add("active");
    if (id === "onglet-membres") afficherMembres();
    if (id === "onglet-historique") afficherHistorique();
    if (id === "onglet-archives") afficherArchives();
    if (id === "onglet-stats") afficherStats();
    if (id === "onglet-parametres") majInfosParametres();
}

function chargerEtatDepuisStockage() {
    const raw = localStorage.getItem(STORAGE_KEY) || localStorage.getItem(BACKUP_KEY);
    if (!raw) return false;
    try {
        const d = JSON.parse(raw);
        if (!d || typeof d !== "object") return false;
        etat = {
            ...etat,
            ...d,
            rencontreActuelle: { ...etat.rencontreActuelle, ...(d.rencontreActuelle || {}) },
            securite: { ...etat.securite, ...(d.securite || {}) },
            historique: Array.isArray(d.historique) ? d.historique : [],
            archives: Array.isArray(d.archives) ? d.archives : [],
            membres: Array.isArray(d.membres) ? d.membres : []
        };
        return true;
    } catch (e) {
        return false;
    }
}

function init() {
    if (!chargerEtatDepuisStockage()) initialiserDonnees();
    const select = document.getElementById("beneficiaireSelect");
    if (select) {
        select.innerHTML = "";
        if (etat.membres.length === 0) {
            const o = document.createElement("option");
            o.value = ""; o.textContent = "— Ajoutez des membres —";
            select.appendChild(o);
        } else {
            etat.membres.forEach(m => {
                const o = document.createElement("option");
                o.value = m.nom; o.textContent = m.nom;
                if (m.nom === etat.rencontreActuelle.beneficiaire) o.selected = true;
                select.appendChild(o);
            });
        }
    }
    if (document.getElementById("dateRencontre")) {
        document.getElementById("dateRencontre").value = etat.rencontreActuelle.date || "2026-08-22";
        document.getElementById("presidentInput").value = etat.rencontreActuelle.president || "";
        document.getElementById("tresorierInput").value = etat.rencontreActuelle.tresorier || "";
        document.getElementById("fraisCaisseFC").value = toSafeNumber(etat.rencontreActuelle.fraisCaisseFC);
        document.getElementById("fraisCaisseUSD").value = toSafeNumber(etat.rencontreActuelle.fraisCaisseUSD);
        document.getElementById("fraisAdminFC").value = toSafeNumber(etat.rencontreActuelle.fraisAdminFC);
        document.getElementById("fraisAdminUSD").value = toSafeNumber(etat.rencontreActuelle.fraisAdminUSD);
    }
    genererTableau();
    calculerTotaux();
    afficherMembres();
    afficherHistorique();
    afficherArchives();
    afficherStats();
    mettreAJourSignatures();
    majInfosParametres();
    activerEcouteurs();
}

function initialiserDonnees() {
    etat.membres = listeMembresBase.map((nom, i) => ({
        id: i + 1, nom,
        totalRecuFC: 0, totalRecuUSD: 0,
        totalRembourseFC: 0, totalRembourseUSD: 0,
        detteFC: 0, detteUSD: 0
    }));
    etat.rencontreActuelle.membres = etat.membres.map(m => ({
        id: m.id, nom: m.nom, fc: 0, usd: 0, statut: "", aPasseLeTour: false
    }));
    etat.historique = [];
    etat.archives = [];
}

function activerEcouteurs() {
    ["presidentInput", "tresorierInput"].forEach(id => {
        const el = document.getElementById(id);
        if (el) el.oninput = mettreAJourSignatures;
    });
    const d = document.getElementById("dateRencontre");
    if (d) d.onchange = mettreAJourSignatures;
    const b = document.getElementById("beneficiaireSelect");
    if (b) b.onchange = reinitialiserBeneficiaire;
    ["fraisCaisseFC", "fraisCaisseUSD", "fraisAdminFC", "fraisAdminUSD"].forEach(id => {
        const el = document.getElementById(id);
        if (el) {
            el.oninput = () => { calculerTotaux(); sauvegarderSansAlerte(); };
            el.onchange = () => {
                if (el.value === "" || parseFloat(el.value) < 0) el.value = 0;
                calculerTotaux();
                sauvegarderSansAlerte();
            };
        }
    });
}

function reinitialiserBeneficiaire() {
    etat.rencontreActuelle.beneficiaire = document.getElementById("beneficiaireSelect").value;
    etat.rencontreActuelle.membres.forEach(m => { if (m.statut === "RECU") m.statut = ""; });
    genererTableau();
    calculerTotaux();
    sauvegarderSansAlerte();
}

function genererTableau() {
    const tb = document.getElementById("tableBody");
    if (!tb) return;
    tb.innerHTML = "";
    if (etat.rencontreActuelle.membres.length === 0) {
        tb.innerHTML = '<tr><td colspan="6" style="text-align:center; color:#666; padding:15px;">Aucun membre. Allez dans "Membres" pour en ajouter.</td></tr>';
        return;
    }
    etat.rencontreActuelle.membres.forEach((m, i) => {
        const tr = document.createElement("tr");
        tr.id = "row-" + m.id;
        const g = etat.membres.find(x => x.id === m.id);
        const d = (g && g.detteFC > 0) ? `<br><small style="color:#cc0000;">Dette: ${g.detteFC.toLocaleString()} FC</small>` : "";
        if (m.statut === "PASSE") tr.classList.add("statut-PASSE");
        if (m.statut === "RECU") tr.classList.add("statut-RECU");
        if (m.statut === "REMBOURSER") tr.classList.add("statut-REMBOURSER");
        tr.innerHTML = `
            <td>${i + 1}</td>
            <td>${m.nom}${d}</td>
            <td><input type="number" value="${m.fc}" oninput="modifierMontant(${m.id}, 'fc', this.value)"></td>
            <td><input type="number" value="${m.usd}" oninput="modifierMontant(${m.id}, 'usd', this.value)"></td>
            <td><select onchange="modifierStatut(${m.id}, this.value)">
                <option value="">-</option>
                <option value="COTISÉ" ${m.statut === "COTISÉ" ? "selected" : ""}>COTISÉ</option>
                <option value="PASSE" ${m.statut === "PASSE" ? "selected" : ""}>PASSE</option>
                <option value="RECU" ${m.statut === "RECU" ? "selected" : ""}>REÇU</option>
                <option value="REMBOURSER" ${m.statut === "REMBOURSER" ? "selected" : ""}>REMBOURSER</option>
            </select></td>
            <td><button onclick="marquerPasse(${m.id})">⏭️</button></td>
        `;
        tb.appendChild(tr);
    });
}

function modifierMontant(id, ch, v) {
    const m = etat.rencontreActuelle.membres.find(x => x.id === id);
    if (m) {
        m[ch] = toSafeNumber(v);
        if (m[ch] > 0 && m.statut !== "RECU" && m.statut !== "REMBOURSER") m.statut = "COTISÉ";
        calculerTotaux();
        sauvegarderSansAlerte();
    }
}

function modifierStatut(id, s) {
    const m = etat.rencontreActuelle.membres.find(x => x.id === id);
    if (m) {
        m.statut = s;
        if (s === "PASSE") { m.fc = 0; m.usd = 0; m.aPasseLeTour = true; }
        else m.aPasseLeTour = false;
        genererTableau();
        calculerTotaux();
        sauvegarderSansAlerte();
    }
}

function marquerPasse(id) { modifierStatut(id, "PASSE"); alert("⏭️ Ce membre a passé le tour."); }

function calculerTotaux() {
    let tFC = 0, tUSD = 0;
    etat.rencontreActuelle.membres.forEach(m => {
        if (m.statut !== "RECU") {
            tFC += toSafeNumber(m.fc);
            tUSD += toSafeNumber(m.usd);
        }
    });
    const cFC = toSafeNumber(document.getElementById("fraisCaisseFC")?.value);
    const cUSD = toSafeNumber(document.getElementById("fraisCaisseUSD")?.value);
    const aFC = toSafeNumber(document.getElementById("fraisAdminFC")?.value);
    const aUSD = toSafeNumber(document.getElementById("fraisAdminUSD")?.value);

    etat.rencontreActuelle.fraisCaisseFC = cFC;
    etat.
