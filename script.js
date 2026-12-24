const STORAGE_KEY = "rebate_tshisangilu_V1";
const BACKUP_KEY = "rebate_tshisangilu_backup_V1";

const MAP_POLICES_PDF = {
    arial: "helvetica",
    calibri: "helvetica",
    times: "times",
    georgia: "times",
    verdana: "helvetica",
    tahoma: "helvetica",
    trebuchet: "helvetica",
    courier: "courier",
    garamond: "times",
    palatino: "times",
    century: "helvetica",
    impact: "helvetica"
};

const MAP_POLICES_WORD = {
    arial: "Arial",
    calibri: "Calibri",
    times: "Times New Roman",
    georgia: "Georgia",
    verdana: "Verdana",
    tahoma: "Tahoma",
    trebuchet: "Trebuchet MS",
    courier: "Courier New",
    garamond: "Garamond",
    palatino: "Palatino Linotype",
    century: "Century Gothic",
    impact: "Impact"
};

let etat = {
    numeroRencontre: 1,
    optionsImpression: {
        police: "arial",
        taille: 12
    },
    rencontreActuelle: {
        numero: 1,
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

function formaterNumeroFiche(num) {
    const n = Math.max(1, parseInt(num, 10) || 1);
    return "N°" + String(n).padStart(3, "0");
}

function mettreAJourTitreFiche() {
    const num = etat.rencontreActuelle.numero || etat.numeroRencontre || 1;
    const el = document.getElementById("titreFicheRistourne");
    if (el) el.textContent = `FICHE RISTOURNE ASARPE ${formaterNumeroFiche(num)}`;
}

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

function basculerOeil(inputId, btn) {
    try {
        const input = document.getElementById(inputId);
        if (!input) return;
        const estCache = input.getAttribute("type") === "password" || input.type === "password";
        input.type = estCache ? "text" : "password";
        if (btn) btn.textContent = estCache ? "🙈" : "👁️";
    } catch (e) {
        console.error(e);
    }
}

function fermerModal(id) {
    const modal = document.getElementById(id);
    if (!modal) return;
    modal.classList.remove("active");
    modal.style.zIndex = "";
}

function ouvrirModalTutoriel() {
    const modal = document.getElementById("modalTutoriel");
    if (!modal) return;
    modal.style.zIndex = "3000";
    modal.classList.add("active");
}

function ouvrirModalOptionsImpression() {
    const opts = etat.optionsImpression || { police: "arial", taille: 12 };
    const p = document.getElementById("optPolice");
    const t = document.getElementById("optTaille");
    if (p) p.value = MAP_POLICES_WORD[opts.police] ? opts.police : "arial";
    if (t) {
        const num = Math.min(24, Math.max(8, parseInt(opts.taille, 10) || 12));
        t.value = String(num);
    }
    const modal = document.getElementById("modalImpression");
    if (!modal) return;
    modal.style.zIndex = "3000";
    modal.classList.add("active");
}

function appliquerOptionsImpressionDOM() {
    const zone = document.getElementById("zoneFicheImprimable");
    if (!zone) return;
    const opts = etat.optionsImpression || { police: "arial", taille: 12 };
    Object.keys(MAP_POLICES_WORD).forEach(k => zone.classList.remove("police-" + k));
    const key = MAP_POLICES_WORD[opts.police] ? opts.police : "arial";
    zone.classList.add("police-" + key);
    const tailleNum = Math.min(24, Math.max(8, parseInt(opts.taille, 10) || 12));
    zone.style.fontSize = tailleNum + "px";
}

function enregistrerOptionsImpression() {
    const police = document.getElementById("optPolice")?.value || "arial";
    const taille = Math.min(24, Math.max(8, parseInt(document.getElementById("optTaille")?.value, 10) || 12));
    etat.optionsImpression = { police, taille };
    appliquerOptionsImpressionDOM();
    sauvegarderSansAlerte();
    fermerModal("modalImpression");
}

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
        fermerModal("modalTutoriel");
        fermerModal("modalImpression");
    }
});

window.onload = function() {
    afficherEcran("ecran-splash");
    init();
    majStatutConnexion();
    setTimeout(() => {
        let s = null;
        try { s = sessionStorage.getItem("rebate_session"); } catch (err) {}
        if (s) {
            const acc = document.getElementById("accueilUsername");
            if (acc) acc.textContent = s;
            afficherEcran("ecran-accueil");
            afficherAccueil();
        } else {
            afficherEcran("ecran-login");
        }
    }, 1800);
};

function seConnecter(e) {
    if (e && typeof e.preventDefault === "function") e.preventDefault();
    const uInput = document.getElementById("loginUsername");
    const pInput = document.getElementById("loginPassword");
    const err = document.getElementById("loginErreur");
    const u = (uInput ? uInput.value : "").trim();
    const p = pInput ? pInput.value : "";

    if (!u || !p) {
        if (err) { err.textContent = "❌ Remplissez tous les champs."; err.classList.add("active"); }
        return;
    }

    const userAttendu = (etat && etat.securite && etat.securite.username) ? etat.securite.username : "admin";
    const passAttendu = (etat && etat.securite && etat.securite.password) ? etat.securite.password : "rebate2026";

    if (u === userAttendu && p === passAttendu) {
        try { sessionStorage.setItem("rebate_session", u); } catch (errSess) {}
        const accUser = document.getElementById("accueilUsername");
        if (accUser) accUser.textContent = u;
        if (err) { err.textContent = ""; err.classList.remove("active"); }
        if (pInput) pInput.value = "";
        try { sauvegarderSansAlerte(); } catch (errSave) {}
        afficherEcran("ecran-accueil");
        try { afficherAccueil(); } catch (errAcc) { console.error(errAcc); }
    } else {
        if (err) { err.textContent = "❌ Identifiants incorrects (admin / rebate2026)."; err.classList.add("active"); }
        if (pInput) pInput.value = "";
    }
}

function seDeconnecter() {
    if (!confirm("🚪 Se déconnecter ?")) return;
    sauvegarderSansAlerte();
    try { sessionStorage.removeItem("rebate_session"); } catch (err) {}
    const uIn = document.getElementById("loginUsername");
    const pIn = document.getElementById("loginPassword");
    const err = document.getElementById("loginErreur");
    if (uIn) uIn.value = "";
    if (pIn) pIn.value = "";
    if (err) err.classList.remove("active");
    afficherEcran("ecran-login");
}

function afficherAccueil() {
    const d = document.getElementById("accueilDate");
    if (d) d.textContent = new Date().toLocaleDateString("fr-FR", { weekday: "long", year: "numeric", month: "long", day: "numeric" });
    const mEl = document.getElementById("accueilMembres");
    const rEl = document.getElementById("accueilRencontres");
    const detEl = document.getElementById("accueilDettes");
    const solEl = document.getElementById("accueilSolde");
    const proEl = document.getElementById("accueilProchain");
    if (mEl) mEl.textContent = etat.membres.length;
    if (rEl) rEl.textContent = etat.historique.length;
    if (detEl) detEl.textContent = etat.membres.reduce((s, m) => s + (m.detteFC || 0), 0).toLocaleString();
    const s = document.getElementById("soldeFC");
    if (solEl) solEl.textContent = s ? s.textContent : "0";
    const p = etat.membres.find(m => m.totalRecuFC === 0);
    if (proEl) proEl.textContent = p ? "👤 " + p.nom : "➕ Ajoutez des membres";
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
    const ong = document.getElementById(id);
    if (ong) ong.classList.add("active");
    if (btn) btn.classList.add("active");
    if (id === "onglet-membres") afficherMembres();
    if (id === "onglet-historique") afficherHistorique();
    if (id === "onglet-archives") afficherArchives();
    if (id === "onglet-stats") afficherStats();
    if (id === "onglet-parametres") majInfosParametres();
}

function chargerEtatDepuisStockage() {
    let raw = null;
    try { raw = localStorage.getItem(STORAGE_KEY) || localStorage.getItem(BACKUP_KEY); } catch (e) { return false; }
    if (!raw) return false;
    try {
        const d = JSON.parse(raw);
        if (!d || typeof d !== "object") return false;
        etat = {
            ...etat,
            ...d,
            optionsImpression: { ...etat.optionsImpression, ...(d.optionsImpression || {}) },
            rencontreActuelle: { ...etat.rencontreActuelle, ...(d.rencontreActuelle || {}) },
            securite: { ...etat.securite, ...(d.securite || {}) },
            historique: Array.isArray(d.historique) ? d.historique : [],
            archives: Array.isArray(d.archives) ? d.archives : [],
            membres: Array.isArray(d.membres) ? d.membres : []
        };
        if (!etat.numeroRencontre) etat.numeroRencontre = Math.max(1, etat.historique.length + 1);
        if (!etat.rencontreActuelle.numero) etat.rencontreActuelle.numero = etat.numeroRencontre;
        return true;
    } catch (e) {
        return false;
    }
}

function init() {
    if (!chargerEtatDepuisStockage()) initialiserDonnees();
    trierMembresAlphabetiquement();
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
    mettreAJourTitreFiche();
    appliquerOptionsImpressionDOM();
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
    etat.numeroRencontre = 1;
    etat.rencontreActuelle.numero = 1;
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

function trierMembresAlphabetiquement() {
    etat.membres.sort((a, b) =>
        (a.nom || "").localeCompare(b.nom || "", "fr", { sensitivity: "base" })
    );

    const ordreIds = etat.membres.map(m => m.id);
    const mapRencontre = new Map(etat.rencontreActuelle.membres.map(m => [m.id, m]));
    const membresOrdonnes = [];

    ordreIds.forEach(id => {
        const existant = mapRencontre.get(id);
        if (existant) {
            membresOrdonnes.push(existant);
        } else {
            const g = etat.membres.find(m => m.id === id);
            membresOrdonnes.push({
                id: g.id, nom: g.nom, fc: 0, usd: 0, statut: "", aPasseLeTour: false
            });
        }
    });

    etat.rencontreActuelle.membres = membresOrdonnes;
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
            <td class="no-print"><button type="button" onclick="marquerPasse(${m.id})">⏭️</button></td>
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
    etat.rencontreActuelle.fraisCaisseUSD = cUSD;
    etat.rencontreActuelle.fraisAdminFC = aFC;
    etat.rencontreActuelle.fraisAdminUSD = aUSD;

    const sFC = cFC + aFC;
    const sUSD = cUSD + aUSD;
    const soldeFC = tFC - sFC;
    const soldeUSD = tUSD - sUSD;

    const totalFC = document.getElementById("totalFC");
    const totalUSD = document.getElementById("totalUSD");
    const subFC = document.getElementById("totalSoustractionFC");
    const subUSD = document.getElementById("totalSoustractionUSD");
    const solFC = document.getElementById("soldeFC");
    const solUSD = document.getElementById("soldeUSD");

    if (totalFC) totalFC.textContent = tFC.toLocaleString();
    if (totalUSD) totalUSD.textContent = tUSD.toLocaleString();
    if (subFC) subFC.textContent = sFC.toLocaleString();
    if (subUSD) subUSD.textContent = sUSD.toLocaleString();
    if (solFC) solFC.textContent = (soldeFC > 0 ? "+" : "") + soldeFC.toLocaleString();
    if (solUSD) solUSD.textContent = (soldeUSD > 0 ? "+" : "") + soldeUSD.toLocaleString();

    const bn = document.getElementById("beneficiaireSelect")?.value;
    if (!bn) return;
    const b = etat.rencontreActuelle.membres.find(m => m.nom === bn);
    if (b) {
        b.statut = "RECU"; b.fc = soldeFC; b.usd = soldeUSD;
        const row = document.getElementById("row-" + b.id);
        if (row) {
            const iFC = row.querySelector("td:nth-child(3) input");
            const iUSD = row.querySelector("td:nth-child(4) input");
            if (iFC) iFC.value = soldeFC;
            if (iUSD) iUSD.value = soldeUSD;
            row.classList.add("statut-RECU");
        }
    }
}

function mettreAJourSignatures() {
    const p = document.getElementById("presidentInput");
    const t = document.getElementById("tresorierInput");
    const d = document.getElementById("dateRencontre");
    if (p) { const v = p.value.trim() || "—"; etat.rencontreActuelle.president = v; const sp = document.getElementById("signaturePresident"); if (sp) sp.textContent = v; }
    if (t) { const v = t.value.trim() || "—"; etat.rencontreActuelle.tresorier = v; const st = document.getElementById("signatureTresorier"); if (st) st.textContent = v; }
    if (d) etat.rencontreActuelle.date = d.value;
    sauvegarderSansAlerte();
}

function validerRencontre() {
    if (!etat.rencontreActuelle.beneficiaire) { alert("⚠️ Sélectionnez un bénéficiaire."); return; }
    if (!confirm("⚠️ Valider cette rencontre ?")) return;
    const bn = document.getElementById("beneficiaireSelect").value;
    const bg = etat.membres.find(m => m.nom === bn);
    const sFC = parseFloat(document.getElementById("soldeFC").textContent.replace(/\s/g, "").replace(/,/g, "").replace("+", "")) || 0;
    const sUSD = parseFloat(document.getElementById("soldeUSD").textContent.replace(/\s/g, "").replace(/,/g, "").replace("+", "")) || 0;
    if (bg) { bg.totalRecuFC += sFC; bg.totalRecuUSD += sUSD; bg.detteFC += sFC; bg.detteUSD += sUSD; }
    etat.rencontreActuelle.membres.forEach(m => {
        const g = etat.membres.find(x => x.id === m.id);
        if (g && m.statut === "REMBOURSER") {
            g.totalRembourseFC += m.fc; g.totalRembourseUSD += m.usd;
            g.detteFC = Math.max(0, g.detteFC - m.fc);
            g.detteUSD = Math.max(0, g.detteUSD - m.usd);
        }
    });
    const arch = JSON.parse(JSON.stringify(etat.rencontreActuelle));
    arch.id = Date.now();
    etat.historique.push(arch);
    etat.numeroRencontre = (etat.rencontreActuelle.numero || etat.numeroRencontre || 1) + 1;
    sauvegarderSansAlerte();
    alert(`✅ Rencontre validée (${formaterNumeroFiche(arch.numero)}) !\n${bn} a reçu ${sFC.toLocaleString()} FC.`);
    afficherMembres();
    afficherHistorique();
    afficherStats();
    majInfosParametres();
    afficherAccueil();
}

/* ARCHIVES */
function archiverRencontreActuelle() {
    sauvegarderSansAlerte();
    const copie = JSON.parse(JSON.stringify(etat.rencontreActuelle));
    copie.archiveId = Date.now();
    copie.archiveDate = new Date().toLocaleString("fr-FR");
    etat.archives.push(copie);
    sauvegarderSansAlerte();
    afficherArchives();
    majInfosParametres();
    alert("🗄️ Rencontre archivée avec succès !");
}

function afficherArchives() {
    const c = document.getElementById("archivesListe");
    if (!c) return;
    const r = (document.getElementById("rechercheArchive")?.value || "").toLowerCase();
    c.innerHTML = "";
    let l = [...(etat.archives || [])].reverse();
    if (r) l = l.filter(a => (a.beneficiaire || "").toLowerCase().includes(r) || (a.date || "").includes(r));
    if (l.length === 0) { c.innerHTML = "<p style='text-align:center; color:#666; padding:20px;'>Aucune archive.</p>"; return; }
    l.forEach(a => {
        const d = document.createElement("div");
        d.className = "historique-item archive-item";
        const t = (a.membres || []).reduce((s, m) => s
