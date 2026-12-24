const STORAGE_KEY = "rebate_tshisangilu_V1";
const BACKUP_KEY = "rebate_tshisangilu_backup_V1";

const MIN_TAILLE_POLICE = 1;
const MAX_TAILLE_POLICE = 24;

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

function normaliserTaillePolice(val) {
    const n = parseInt(val, 10);
    if (!Number.isFinite(n)) return 12;
    return Math.min(MAX_TAILLE_POLICE, Math.max(MIN_TAILLE_POLICE, n));
}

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
        const estCache = (input.getAttribute("type") || input.type) === "password";
        const nouveauType = estCache ? "text" : "password";
        input.type = nouveauType;
        input.setAttribute("type", nouveauType);
        const bouton = btn || input.parentElement?.querySelector(".btn-oeil");
        if (bouton) bouton.textContent = estCache ? "🙈" : "👁️";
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
    modal.style.zIndex = "4000";
    modal.classList.add("active");
}

function peuplerSelectTailles(selectEl, valeurActuelle) {
    if (!selectEl) return;
    const existantes = new Set(Array.from(selectEl.options).map(o => parseInt(o.value, 10)));
    for (let t = MIN_TAILLE_POLICE; t <= MAX_TAILLE_POLICE; t++) {
        if (!existantes.has(t)) {
            const opt = document.createElement("option");
            opt.value = String(t);
            opt.textContent = t === 12 ? "12 (Normal)" : t === 24 ? "24 (Grand)" : String(t);
            selectEl.appendChild(opt);
        }
    }
    const optionsTriees = Array.from(selectEl.options).sort((a, b) => parseInt(a.value, 10) - parseInt(b.value, 10));
    selectEl.innerHTML = "";
    optionsTriees.forEach(o => selectEl.appendChild(o));
    selectEl.value = String(normaliserTaillePolice(valeurActuelle));
}

function ouvrirModalOptionsImpression() {
    const opts = etat.optionsImpression || { police: "arial", taille: 12 };
    const p = document.getElementById("optPolice");
    const t = document.getElementById("optTaille");
    if (p) p.value = MAP_POLICES_WORD[opts.police] ? opts.police : "arial";
    peuplerSelectTailles(t, opts.taille);
    const modal = document.getElementById("modalImpression");
    if (!modal) return;
    modal.style.zIndex = "4000";
    modal.classList.add("active");
}

function appliquerOptionsImpressionDOM() {
    const zone = document.getElementById("zoneFicheImprimable");
    if (!zone) return;
    const opts = etat.optionsImpression || { police: "arial", taille: 12 };
    Object.keys(MAP_POLICES_WORD).forEach(k => zone.classList.remove("police-" + k));
    const key = MAP_POLICES_WORD[opts.police] ? opts.police : "arial";
    zone.classList.add("police-" + key);
    const tailleNum = normaliserTaillePolice(opts.taille);
    zone.style.fontSize = tailleNum + "px";
}

function enregistrerOptionsImpression() {
    const police = document.getElementById("optPolice")?.value || "arial";
    const taille = normaliserTaillePolice(document.getElementById("optTaille")?.value);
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

/* Délégation de secours pour éviter tout blocage si un attribut onclick est ignoré */
document.addEventListener("click", function(e) {
    const btnOeil = e.target.closest(".btn-oeil");
    if (btnOeil) {
        const wrapper = btnOeil.closest(".password-wrapper");
        const input = wrapper ? wrapper.querySelector("input") : null;
        if (input && input.id) {
            e.preventDefault();
            basculerOeil(input.id, btnOeil);
        }
        return;
    }
    const btnForgot = e.target.closest("#btnMotDePasseOublie, .login-forgot-btn");
    if (btnForgot) {
        e.preventDefault();
        ouvrirModalMotDePasseOublie();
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
            optionsImpression: {
                ...etat.optionsImpression,
                ...(d.optionsImpression || {}),
                taille: normaliserTaillePolice((d.optionsImpression && d.optionsImpression.taille) || etat.optionsImpression.taille)
            },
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
    peuplerSelectTailles(document.getElementById("optTaille"), etat.optionsImpression?.taille);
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
        const t = (a.membres || []).reduce((s, m) => s + (m.fc || 0), 0);
        d.innerHTML = `
            <div class="archive-actions">
                <button type="button" class="btn-restore" onclick="restaurerArchive(${a.archiveId})">♻️ Restaurer</button>
                <button type="button" class="btn-suppr-hist-inline" onclick="supprimerArchive(${a.archiveId})">🗑️</button>
            </div>
            <h3>🗄️ ${formaterNumeroFiche(a.numero || 1)} — ${a.date || "—"} — ${a.beneficiaire || "Sans bénéficiaire"}</h3>
            <p>Archivée le : ${a.archiveDate || "—"}</p>
            <p>💰 Total : ${t.toLocaleString()} FC</p>
        `;
        c.appendChild(d);
    });
}

function restaurerArchive(archiveId) {
    const found = etat.archives.find(a => a.archiveId === archiveId);
    if (!found || !confirm("Restaurer cette archive dans la rencontre actuelle ?")) return;
    etat.rencontreActuelle = JSON.parse(JSON.stringify(found));
    sauvegarderSansAlerte();
    init();
    allerVersApp("onglet-rencontre", "tab-rencontre");
    alert("♻️ Archive restaurée !");
}

function supprimerArchive(archiveId) {
    if (!confirm("Supprimer cette archive ?")) return;
    etat.archives = etat.archives.filter(a => a.archiveId !== archiveId);
    sauvegarderSansAlerte();
    afficherArchives();
    majInfosParametres();
}

function viderArchives() {
    if (!confirm("Vider toutes les archives ?")) return;
    etat.archives = [];
    sauvegarderSansAlerte();
    afficherArchives();
    majInfosParametres();
}

/* MEMBRES, HISTORIQUE, STATS */
function afficherMembres() {
    const tb = document.getElementById("tableMembresBody");
    if (!tb) return;
    const r = (document.getElementById("rechercheMembre")?.value || "").toLowerCase();
    tb.innerHTML = "";
    let c = 0;
    etat.membres.forEach(m => {
        if (r && !m.nom.toLowerCase().includes(r)) return;
        c++;
        const st = m.detteFC > 0 ? `<span class="badge-dette">Doit ${m.detteFC.toLocaleString()}</span>` : `<span class="badge-solde">À jour</span>`;
        const tr = document.createElement("tr");
        tr.innerHTML = `
            <td>${m.nom}</td>
            <td>${m.totalRecuFC.toLocaleString()}</td>
            <td>${m.totalRembourseFC.toLocaleString()}</td>
            <td>${m.detteFC.toLocaleString()}</td>
            <td>${st}</td>
            <td>
                <button type="button" class="btn-action btn-edit" onclick="modifierMembre(${m.id})">✏️</button>
                <button type="button" class="btn-action btn-delete" onclick="supprimerMembre(${m.id})">🗑️</button>
            </td>
        `;
        tb.appendChild(tr);
    });
    if (c === 0) tb.innerHTML = `<tr><td colspan="6" style="text-align:center; color:#666;">Aucun membre</td></tr>`;
}

function ajouterMembre() {
    const n = prompt("Nom du nouveau membre :");
    if (!n || n.trim() === "") return;
    const nomPropre = n.trim();
    if (!confirm(`Confirmer l'enregistrement de "${nomPropre}" ? (Classement alphabétique automatique)`)) return;
    const id = Math.max(...etat.membres.map(m => m.id), 0) + 1;
    etat.membres.push({ id, nom: nomPropre, totalRecuFC: 0, totalRecuUSD: 0, totalRembourseFC: 0, totalRembourseUSD: 0, detteFC: 0, detteUSD: 0 });
    etat.rencontreActuelle.membres.push({ id, nom: nomPropre, fc: 0, usd: 0, statut: "", aPasseLeTour: false });
    trierMembresAlphabetiquement();
    if (!etat.rencontreActuelle.beneficiaire) etat.rencontreActuelle.beneficiaire = nomPropre;
    sauvegarderSansAlerte();
    init();
    alert(`✅ ${nomPropre} ajouté et classé par ordre alphabétique !`);
}

function modifierMembre(id) {
    const m = etat.membres.find(x => x.id === id);
    if (!m) return;
    const nn = prompt("Nouveau nom :", m.nom);
    if (!nn || nn.trim() === "") return;
    const nomPropre = nn.trim();
    if (!confirm(`Confirmer la modification en "${nomPropre}" ?`)) return;
    const an = m.nom;
    m.nom = nomPropre;
    const mr = etat.rencontreActuelle.membres.find(x => x.id === id);
    if (mr) mr.nom = nomPropre;
    etat.historique.forEach(h => {
        h.membres.forEach(hm => { if (hm.id === id) hm.nom = nomPropre; });
        if (h.beneficiaire === an) h.beneficiaire = nomPropre;
    });
    if (etat.rencontreActuelle.beneficiaire === an) etat.rencontreActuelle.beneficiaire = nomPropre;
    trierMembresAlphabetiquement();
    sauvegarderSansAlerte();
    init();
    alert("✅ Membre modifié et reclassé par ordre alphabétique !");
}

function supprimerMembre(id) {
    const m = etat.membres.find(x => x.id === id);
    if (!m) return;
    if (m.detteFC > 0) { if (!confirm(`⚠️ ${m.nom} a une dette. Supprimer ?`)) return; }
    else if (!confirm(`Supprimer ${m.nom} ?`)) return;
    etat.membres = etat.membres.filter(x => x.id !== id);
    etat.rencontreActuelle.membres = etat.rencontreActuelle.membres.filter(x => x.id !== id);
    sauvegarderSansAlerte();
    init();
    alert("🗑️ Supprimé.");
}

function afficherHistorique() {
    const c = document.getElementById("historiqueListe");
    if (!c) return;
    const r = (document.getElementById("rechercheHistorique")?.value || "").toLowerCase();
    c.innerHTML = "";
    let l = [...etat.historique].reverse();
    if (r) l = l.filter(h => h.beneficiaire.toLowerCase().includes(r) || h.date.includes(r));
    if (l.length === 0) { c.innerHTML = "<p style='text-align:center; color:#666; padding:20px;'>Aucune rencontre.</p>"; return; }
    l.forEach(h => {
        const d = document.createElement("div");
        d.className = "historique-item";
        const b = h.membres.find(m => m.nom === h.beneficiaire);
        const t = h.membres.reduce((s, m) => s + m.fc, 0);
        d.innerHTML = `
            <button type="button" class="btn-suppr-hist" onclick="supprimerHistorique(${h.id})">🗑️</button>
            <h3>📅 ${formaterNumeroFiche(h.numero || 1)} — ${h.date} - ${h.beneficiaire}</h3>
            <p>👤 ${h.president} | ${h.tresorier}</p>
            <p>💰 Total : ${t.toLocaleString()} FC</p>
            <p class="solde-hist">🎯 Reçu : ${b ? b.fc.toLocaleString() : 0} FC</p>
        `;
        c.appendChild(d);
    });
}

function supprimerHistorique(id) {
    if (!confirm("Supprimer cette rencontre ?")) return;
    etat.historique = etat.historique.filter(h => h.id !== id);
    sauvegarderSansAlerte();
    afficherHistorique();
    afficherStats();
}

function afficherStats() {
    const tm = document.getElementById("statTotalMembres");
    const tr = document.getElementById("statTotalRencontres");
    const tc = document.getElementById("statTotalCollecte");
    const td = document.getElementById("statTotalDistribue");
    const tdt = document.getElementById("statTotalDette");
    const maj = document.getElementById("statMembresAJour");
    if (tm) tm.textContent = etat.membres.length;
    if (tr) tr.textContent = etat.historique.length;
    if (tc) tc.textContent = etat.historique.reduce((s, h) => s + h.membres.reduce((a, m) => a + m.fc, 0), 0).toLocaleString();
    if (td) td.textContent = etat.membres.reduce((s, m) => s + m.totalRecuFC, 0).toLocaleString();
    if (tdt) tdt.textContent = etat.membres.reduce((s, m) => s + m.detteFC, 0).toLocaleString();
    if (maj) maj.textContent = etat.membres.filter(m => m.detteFC === 0).length + "/" + etat.membres.length;
    const cl = [...etat.membres].filter(m => m.totalRecuFC > 0).sort((a, b) => b.totalRecuFC - a.totalRecuFC);
    const c = document.getElementById("classementBenef");
    if (!c) return;
    if (cl.length === 0) { c.innerHTML = "<p style='text-align:center; color:#666; padding:10px;'>Aucun bénéficiaire.</p>"; return; }
    c.innerHTML = cl.map((m, i) => `<div class="classement-item"><span class="rang">#${i + 1}</span><span>${m.nom}</span><span>${m.totalRecuFC.toLocaleString()} FC</span></div>`).join("");
}

function majInfosParametres() {
    const a = document.getElementById("infoMembres");
    const b = document.getElementById("infoRencontres");
    const c = document.getElementById("infoArchives");
    const n = document.getElementById("infoNumeroFiche");
    if (a) a.textContent = etat.membres.length;
    if (b) b.textContent = etat.historique.length;
    if (c) c.textContent = (etat.archives || []).length;
    if (n) n.textContent = formaterNumeroFiche(etat.rencontreActuelle.numero || etat.numeroRencontre || 1);
}

/* SÉCURITÉ */
function ouvrirModalSecurite() {
    document.getElementById("newUsername").value = etat.securite.username;
    document.getElementById("currentPassword").value = "";
    document.getElementById("newPassword").value = "";
    document.getElementById("secretQuestion").value = etat.securite.question || "";
    document.getElementById("secretAnswer").value = "";
    const modal = document.getElementById("modalSecurite");
    if (!modal) return;
    modal.style.zIndex = "4000";
    modal.classList.add("active");
}

function changerIdentifiants() {
    const u = document.getElementById("newUsername").value.trim();
    const cur = document.getElementById("currentPassword").value;
    const p = document.getElementById("newPassword").value;
    const q = document.getElementById("secretQuestion").value.trim();
    const r = document.getElementById("secretAnswer").value.trim();
    if (!u) { alert("Le nom est vide."); return; }
    if (cur !== etat.securite.password) { alert("❌ Mot de passe actuel incorrect."); return; }
    if (!p || p.length < 4) { alert("Mot de passe : minimum 4 caractères."); return; }
    etat.securite.username = u;
    etat.securite.password = p;
    if (q) etat.securite.question = q;
    if (r) etat.securite.reponse = r.toLowerCase();
    sauvegarderSansAlerte();
    fermerModal("modalSecurite");
    alert("✅ Identifiants et mot de passe modifiés !");
}

function ouvrirModalMotDePasseOublie() {
    try {
        const modal = document.getElementById("modalOublie");
        if (!modal) return;
        const q = (etat && etat.securite && etat.securite.question) ? etat.securite.question : "Quelle est la ville du groupe ?";
        const txt = document.getElementById("texteQuestionSecrete");
        if (txt) txt.textContent = "Question : " + q + " (code de secours : REBATE-RESET)";
        const rIn = document.getElementById("resetAnswerInput");
        const pIn = document.getElementById("resetNewPassword");
        if (rIn) { rIn.value = ""; rIn.type = "password"; }
        if (pIn) { pIn.value = ""; pIn.type = "password"; }
        modal.style.zIndex = "4000";
        modal.classList.add("active");
    } catch (e) {
        alert("Erreur ouverture mot de passe oublié : " + e.message);
    }
}

function reinitialiserMotDePasse() {
    const rep = (document.getElementById("resetAnswerInput")?.value || "").trim().toLowerCase();
    const np = document.getElementById("resetNewPassword")?.value || "";
    const bonneRep = (etat.securite.reponse || "").toLowerCase();
    const codeSecours = (etat.securite.codeSecours || "REBATE-RESET").toLowerCase();
    if (!rep || (rep !== bonneRep && rep !== codeSecours)) { alert("❌ Réponse ou code incorrect."); return; }
    if (!np || np.length < 4) { alert("❌ Nouveau mot de passe : minimum 4 caractères."); return; }
    etat.securite.password = np;
    sauvegarderSansAlerte();
    fermerModal("modalOublie");
    alert("✅ Mot de passe réinitialisé !");
}

/* IMPORT / EXPORT / PARTAGE */
function exporterDonnees() {
    sauvegarderSansAlerte();
    const blob = new Blob([JSON.stringify(etat, null, 2)], { type: "application/json" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = "rebate_" + new Date().toISOString().split("T")[0] + ".json";
    a.click();
    alert("📤 Exporté !");
}

function importerDonnees(e) {
    const f = e.target.files[0];
    if (!f) return;
    const r = new FileReader();
    r.onload = function(ev) {
        try {
            const d = JSON.parse(ev.target.result);
            if (!d.membres) throw new Error("invalide");
            if (!confirm("Remplacer les données ?")) return;
            etat = { ...etat, ...d, archives: Array.isArray(d.archives) ? d.archives : [] };
            sauvegarderSansAlerte();
            init();
            alert("📥 Importé !");
        } catch (err) { alert("❌ Fichier invalide"); }
    };
    r.readAsText(f);
}

function effacerHistorique() {
    if (!confirm("Effacer tout l'historique ?")) return;
    etat.historique = [];
    sauvegarderSansAlerte();
    afficherHistorique();
    afficherStats();
    alert("🗑️ Effacé.");
}

function genererMessageRecap() {
    const numFiche = formaterNumeroFiche(etat.rencontreActuelle.numero || etat.numeroRencontre || 1);
    const date = document.getElementById("dateRencontre").value;
    const b = document.getElementById("beneficiaireSelect").value;
    const p = document.getElementById("presidentInput").value;
    const t = document.getElementById("tresorierInput").value;
    const tFC = document.getElementById("totalFC").textContent;
    const tUSD = document.getElementById("totalUSD").textContent;
    const subFC = document.getElementById("totalSoustractionFC").textContent;
    const subUSD = document.getElementById("totalSoustractionUSD").textContent;
    const sFC = document.getElementById("soldeFC").textContent;
    const sUSD = document.getElementById("soldeUSD").textContent;
    let m = `*💰 FICHE RISTOURNE ASARPE ${numFiche}*\n\n📅 Date : ${date}\n🎯 Bénéficiaire : ${b}\n👤 Président : ${p}\n👤 Trésorier : ${t}\n\n📊 Total : ${tFC} FC | ${tUSD} USD\n➖ Soustraction : ${subFC} FC | ${subUSD} USD\n🎯 Solde : ${sFC} FC | ${sUSD} USD\n\n👥 Détail :\n`;
    etat.rencontreActuelle.membres.forEach((x, i) => {
        if (x.statut === "PASSE") m += (i + 1) + ". ⏭️ " + x.nom + " (passé)\n";
        else if (x.statut === "RECU") m += (i + 1) + ". 🎁 " + x.nom + " : REÇOIT " + x.fc.toLocaleString() + " FC\n";
        else if (x.statut === "REMBOURSER") m += (i + 1) + ". 🔄 " + x.nom + " : rembourse " + x.fc.toLocaleString() + " FC\n";
        else if (x.statut === "COTISÉ") m += (i + 1) + ". ✅ " + x.nom + " : " + (x.usd > 0 ? x.usd + " USD" : x.fc.toLocaleString() + " FC") + "\n";
        else m += (i + 1) + ". ⚠️ " + x.nom + "\n";
    });
    return m;
}

function ouvrirWhatsApp(msg) {
    const t = encodeURIComponent(msg);
    const mobile = /Android|iPhone|iPad|iPod/i.test(navigator.userAgent);
    if (mobile) {
        const fb = setTimeout(() => { window.location.href = "https://api.whatsapp.com/send?text=" + t; }, 2000);
        document.addEventListener("visibilitychange", function h() { if (document.hidden) { clearTimeout(fb); document.removeEventListener("visibilitychange", h); } });
        window.location.href = "whatsapp://send?text=" + t;
    } else window.open("https://api.whatsapp.com/send?text=" + t, "_blank");
}

function ouvrirWhatsAppBusiness(msg) {
    const t = encodeURIComponent(msg);
    const mobile = /Android|iPhone|iPad|iPod/i.test(navigator.userAgent);
    if (mobile) {
        const fb = setTimeout(() => { window.location.href = "https://api.whatsapp.com/send?text=" + t; }, 2000);
        document.addEventListener("visibilitychange", function h() { if (document.hidden) { clearTimeout(fb); document.removeEventListener("visibilitychange", h); } });
        window.location.href = "whatsapp-business://send?text=" + t;
    } else window.open("https://api.whatsapp.com/send?text=" + t, "_blank");
}

function ouvrirMessenger(msg) {
    copier(msg);
    const mobile = /Android|iPhone|iPad|iPod/i.test(navigator.userAgent);
    if (mobile) {
        const fb = setTimeout(() => { window.location.href = "https://www.messenger.com/"; }, 2000);
        document.addEventListener("visibilitychange", function h() { if (document.hidden) { clearTimeout(fb); document.removeEventListener("visibilitychange", h); } });
        window.location.href = "fb-messenger://";
        setTimeout(() => alert("📋 Texte copié ! Collez-le dans Messenger."), 2500);
    } else { window.open("https://www.messenger.com/", "_blank"); alert("📋 Texte copié !"); }
}

function copierTexte(msg) { copier(msg); alert("📋 Texte copié !"); }

function copier(t) {
    if (navigator.clipboard) navigator.clipboard.writeText(t);
    else {
        const ta = document.createElement("textarea");
        ta.value = t; document.body.appendChild(ta); ta.select();
        try { document.execCommand("copy"); } catch (e) {}
        document.body.removeChild(ta);
    }
}

function partagerNatif(m) {
    if (navigator.share) navigator.share({ title: "REBATE-TSHISANGILU", text: m }).catch(() => {});
    else copierTexte(m);
}

/* PDF SELON MODÈLE DEMANDÉ */
function genererPDF() {
    try {
        if (!window.jspdf || !window.jspdf.jsPDF) { alert("⏳ PDF en chargement."); return; }
        const { jsPDF } = window.jspdf;
        const doc = new jsPDF();
        const opts = etat.optionsImpression || { police: "arial", taille: 12 };
        const fontPdf = MAP_POLICES_PDF[opts.police] || "helvetica";
        const baseSize = normaliserTaillePolice(opts.taille);

        const numFiche = formaterNumeroFiche(etat.rencontreActuelle.numero || etat.numeroRencontre || 1);
        const date = document.getElementById("dateRencontre").value;
        const b = document.getElementById("beneficiaireSelect").value;
        const p = document.getElementById("presidentInput").value || "—";
        const t = document.getElementById("tresorierInput").value || "—";

        doc.setFont(fontPdf, "bold");
        doc.setFillColor(204, 0, 0); doc.rect(0, 0, 210, 20, "F");
        doc.setTextColor(255, 255, 255); doc.setFontSize(Math.min(28, baseSize + 4));
        doc.text(`FICHE RISTOURNE ASARPE ${numFiche}`, 105, 13, { align: "center" });

        doc.setFillColor(0, 0, 204); doc.rect(0, 20, 210, 25, "F");
        doc.setFontSize(baseSize);
        doc.text("Date : " + date, 10, 28);
        doc.text("Beneficiaire : " + b, 10, 34);
        doc.text("President : " + p, 10, 40);
        doc.text("Tresorier : " + t, 110, 28);

        const rows = etat.rencontreActuelle.membres.map((x, i) => [
            i + 1, x.nom, Number(x.fc || 0).toLocaleString(), Number(x.usd || 0).toLocaleString(), x.statut || "-"
        ]);
        if (typeof doc.autoTable === "function") {
            doc.autoTable({
                startY: 50,
                head: [["N", "NOMS", "FC", "USD", "OBS"]],
                body: rows,
                theme: "grid",
                styles: { font: fontPdf, fontSize: Math.max(6, baseSize - 1), halign: "center" },
                headStyles: { fillColor: [0, 0, 204], textColor: 255, fontStyle: "bold", halign: "center" },
                alternateRowStyles: { fillColor: [230, 242, 255] }
            });
        }

        let y = doc.lastAutoTable ? doc.lastAutoTable.finalY + 5 : 60;
        const tFC = document.getElementById("totalFC").textContent;
        const tUSD = document.getElementById("totalUSD").textContent;
        const cFC = toSafeNumber(document.getElementById("fraisCaisseFC")?.value).toLocaleString();
        const cUSD = toSafeNumber(document.getElementById("fraisCaisseUSD")?.value).toLocaleString();
        const aFC = toSafeNumber(document.getElementById("fraisAdminFC")?.value).toLocaleString();
        const aUSD = toSafeNumber(document.getElementById("fraisAdminUSD")?.value).toLocaleString();
        const subFC = document.getElementById("totalSoustractionFC").textContent;
        const subUSD = document.getElementById("totalSoustractionUSD").textContent;
        const sFC = document.getElementById("soldeFC").textContent;
        const sUSD = document.getElementById("soldeUSD").textContent;

        doc.setFont(fontPdf, "bold");
        doc.setFillColor(204, 0, 0); doc.rect(10, y, 190, 8, "F");
        doc.setTextColor(255, 255, 255); doc.setFontSize(baseSize);
        doc.text("TOTAL COTISATION", 15, y + 5.5);
        doc.text(tFC + " FC", 130, y + 5.5);
        doc.text(tUSD + " USD", 165, y + 5.5);

        y += 12;
        doc.setFillColor(0, 0, 204); doc.rect(10, y, 190, 24, "F");
        doc.setTextColor(255, 255, 255); doc.setFontSize(Math.max(6, baseSize - 1));
        doc.text("SOUSTRACTION", 105, y + 5.5, { align: "center" });
        doc.text(`CAISSE : ${cFC} FC | ${cUSD} USD`, 15, y + 12);
        doc.text(`ADMINISTRATION : ${aFC} FC | ${aUSD} USD`, 15, y + 17.5);
        doc.text(`TOTAL SOUSTRACTION : ${subFC} FC | ${subUSD} USD`, 15, y + 22.5);

        y += 28;
        doc.setFillColor(0, 0, 0); doc.rect(10, y, 190, 16, "F");
        doc.setTextColor(255, 215, 0); doc.setFontSize(Math.min(26, baseSize + 1));
        doc.text("SOLDE BENEFICIAIRE", 15, y + 6.5);
        doc.text(sFC + " FC  |  " + sUSD + " USD", 15, y + 13);

        y += 26;
        doc.setTextColor(0, 0, 0); doc.setFontSize(baseSize);
        doc.line(15, y, 90, y);
        doc.line(120, y, 195, y);
        doc.text("TRESORIER", 52.5, y + 5, { align: "center" });
        doc.text(t, 52.5, y + 10, { align: "center" });
        doc.text("PRESIDENTE", 157.5, y + 5, { align: "center" });
        doc.text(p, 157.5, y + 10, { align: "center" });

        doc.save(`FICHE_RISTOURNE_ASARPE_${numFiche}_${date}.pdf`);
        alert("✅ PDF généré !");
    } catch (e) { alert("❌ Erreur : " + e.message); }
}

/* WORD SELON MODÈLE DEMANDÉ */
function genererWord() {
    try {
        if (typeof window.docx === "undefined") { alert("⏳ Word en chargement."); return; }
        const { Document, Packer, Paragraph, TextRun, Table, TableRow, TableCell, WidthType, AlignmentType } = window.docx;
        const opts = etat.optionsImpression || { police: "arial", taille: 12 };
        const fontWord = MAP_POLICES_WORD[opts.police] || "Arial";
        const sizeHalfPt = normaliserTaillePolice(opts.taille) * 2;

        const numFiche = formaterNumeroFiche(etat.rencontreActuelle.numero || etat.numeroRencontre || 1);
        const date = document.getElementById("dateRencontre").value;
        const b = document.getElementById("beneficiaireSelect").value;
        const p = document.getElementById("presidentInput").value || "—";
        const t = document.getElementById("tresorierInput").value || "—";
        const tFC = document.getElementById("totalFC").textContent;
        const tUSD = document.getElementById("totalUSD").textContent;
        const subFC = document.getElementById("totalSoustractionFC").textContent;
        const subUSD = document.getElementById("totalSoustractionUSD").textContent;
        const sFC = document.getElementById("soldeFC").textContent;
        const sUSD = document.getElementById("soldeUSD").textContent;

        const titre = new Paragraph({
            alignment: AlignmentType.CENTER,
            children: [new TextRun({ text: `FICHE RISTOURNE ASARPE ${numFiche}`, bold: true, size: sizeHalfPt + 8, color: "CC0000", font: fontWord })]
        });
        const infos = new Paragraph({
            spacing: { before: 200, after: 200 },
            children: [new TextRun({ text: `Date : ${date}\nBeneficiaire : ${b}\nPresident : ${p}      Tresorier : ${t}`, size: sizeHalfPt, font: fontWord })]
        });
        const rows = etat.rencontreActuelle.membres.map((x, i) => new TableRow({ children: [
            new TableCell({ children: [new Paragraph({ children: [new TextRun({ text: String(i + 1), font: fontWord, size: sizeHalfPt })] })] }),
            new TableCell({ children: [new Paragraph({ children: [new TextRun({ text: x.nom, font: fontWord, size: sizeHalfPt })] })] }),
            new TableCell({ children: [new Paragraph({ children: [new TextRun({ text: Number(x.fc || 0).toLocaleString(), font: fontWord, size: sizeHalfPt })] })] }),
            new TableCell({ children: [new Paragraph({ children: [new TextRun({ text: Number(x.usd || 0).toLocaleString(), font: fontWord, size: sizeHalfPt })] })] }),
            new TableCell({ children: [new Paragraph({ children: [new TextRun({ text: x.statut || "-", font: fontWord, size: sizeHalfPt })] })] })
        ]}));
        const tab = new Table({ width: { size: 100, type: WidthType.PERCENTAGE }, rows: [
            new TableRow({ tableHeader: true, children: [
                new TableCell({ children: [new Paragraph({ children: [new TextRun({ text: "N", bold: true, font: fontWord, size: sizeHalfPt })] })] }),
                new TableCell({ children: [new Paragraph({ children: [new TextRun({ text: "NOMS", bold: true, font: fontWord, size: sizeHalfPt })] })] }),
                new TableCell({ children: [new Paragraph({ children: [new TextRun({ text: "FC", bold: true, font: fontWord, size: sizeHalfPt })] })] }),
                new TableCell({ children: [new Paragraph({ children: [new TextRun({ text: "USD", bold: true, font: fontWord, size: sizeHalfPt })] })] }),
                new TableCell({ children: [new Paragraph({ children: [new TextRun({ text: "OBS", bold: true, font: fontWord, size: sizeHalfPt })] })] })
            ]}),
            ...rows
        ]});
        const tot = new Paragraph({ spacing: { before: 200 }, children: [new TextRun({ text: `TOTAL COTISATION : ${tFC} FC | ${tUSD} USD`, bold: true, color: "CC0000", font: fontWord, size: sizeHalfPt })] });
        const sou = new Paragraph({ spacing: { before: 150 }, children: [new TextRun({ text: `SOUSTRACTION : ${subFC} FC | ${subUSD} USD`, bold: true, color: "0000CC", font: fontWord, size: sizeHalfPt })] });
        const sol = new Paragraph({ spacing: { before: 200 }, alignment: AlignmentType.CENTER, children: [new TextRun({ text: `SOLDE BENEFICIAIRE : ${sFC} FC | ${sUSD} USD`, bold: true, size: sizeHalfPt + 6, font: fontWord })] });
        const sig = new Paragraph({ spacing: { before: 300 }, children: [new TextRun({ text: `TRESORIER : ${t}          PRESIDENTE : ${p}`, bold: true, font: fontWord, size: sizeHalfPt })] });

        const doc = new Document({ sections: [{ children: [titre, infos, tab, tot, sou, sol, sig] }] });
        Packer.toBlob(doc).then(blob => {
            if (typeof saveAs === "function") saveAs(blob, `FICHE_RISTOURNE_ASARPE_${numFiche}_${date}.docx`);
            else { const u = URL.createObjectURL(blob); const a = document.createElement("a"); a.href = u; a.download = "fiche_asarpe.docx"; a.click(); }
            alert("✅ Word généré !");
        });
    } catch (e) { alert("❌ Erreur : " + e.message); }
}

function nouvelleRencontre() {
    if (!confirm("Créer une nouvelle rencontre ?")) return;
    etat.numeroRencontre = (etat.rencontreActuelle.numero || etat.numeroRencontre || 1) + 1;
    etat.rencontreActuelle.numero = etat.numeroRencontre;
    etat.rencontreActuelle.membres.forEach(m => { m.fc = 0; m.usd = 0; m.statut = ""; m.aPasseLeTour = false; });
    const p = etat.membres.find(m => m.totalRecuFC === 0);
    if (p) etat.rencontreActuelle.beneficiaire = p.nom;
    etat.rencontreActuelle.date = new Date().toISOString().split("T")[0];
    sauvegarderSansAlerte();
    init();
    alert(`🆕 Nouvelle rencontre prête (${formaterNumeroFiche(etat.rencontreActuelle.numero)}) !`);
}

function sauvegarder() { mettreAJourSignatures(); sauvegarderSansAlerte(); alert("💾 Sauvegardé !"); }

function sauvegarderSansAlerte() {
    if (document.getElementById("dateRencontre")) {
        etat.rencontreActuelle.date = document.getElementById("dateRencontre").value;
        etat.rencontreActuelle.beneficiaire = document.getElementById("beneficiaireSelect").value;
        etat.rencontreActuelle.president = document.getElementById("presidentInput").value;
        etat.rencontreActuelle.tresorier = document.getElementById("tresorierInput").value;
        etat.rencontreActuelle.fraisCaisseFC = toSafeNumber(document.getElementById("fraisCaisseFC").value);
        etat.rencontreActuelle.fraisCaisseUSD = toSafeNumber(document.getElementById("fraisCaisseUSD").value);
        etat.rencontreActuelle.fraisAdminFC = toSafeNumber(document.getElementById("fraisAdminFC").value);
        etat.rencontreActuelle.fraisAdminUSD = toSafeNumber(document.getElementById("fraisAdminUSD").value);
    }
    try {
        const serialized = JSON.stringify(etat);
        localStorage.setItem(STORAGE_KEY, serialized);
        localStorage.setItem(BACKUP_KEY, serialized);
    } catch (e) {
        console.error(e);
    }
}

function reinitialiser() {
    if (!confirm("⚠️ Toutes les données seront effacées. Continuer ?")) return;
    if (!confirm("Vraiment sûr ?")) return;
    try {
        localStorage.removeItem(STORAGE_KEY);
        localStorage.removeItem(BACKUP_KEY);
        sessionStorage.removeItem("rebate_session");
    } catch (e) {}
    location.reload();
}

function exporterPDF() {
    appliquerOptionsImpressionDOM();
    window.print();
}
