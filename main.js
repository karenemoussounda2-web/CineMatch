const options = {
  method: "GET",
  headers: {
    accept: "application/json",
    Authorization:
      "Bearer eyJhbGciOiJIUzI1NiJ9.eyJhdWQiOiI1MzA2MDcxOWE1MTE0ZDJjZDZmMmM4MTI2MmU0Yjc4YyIsIm5iZiI6MTc4NjQ4MjMxMi4zNDIwMDAyLCJzdWIiOiI2YTdiOGU4ODllNGE1MjU1ZWU5ZDIwYjgiLCJzY29wZXMiOlsiYXBpX3JlYWQiXSwidmVyc2lvbiI6MX0._mOFzCGYyODPMASlnWzle5ysMf6RLOPeBhCVOV1KLF4",
  },
};

const btnRech = document.getElementById("btn-rech");
const filmRech = document.getElementById("rech-input");
const btnFavoris = document.getElementById("favToggleBtn");
const overlayFenetre = document.getElementById("fenetreOverlay");
const fermetureFenetre = document.getElementById("fenetreClose");
const titreFenetre = document.getElementById("fenetreTitle");
const afficheFenetre = document.getElementById("fenetrePoster");
const genresFenetre = document.getElementById("fenetreGenres");
const descriptionFenetre = document.getElementById("fenetreDescrip");
const coeurFenetre = document.getElementById("fenetreHeart");
const noteFenetre = document.getElementById("fenetreNote");
const grille = document.getElementById("grid");
const sectionFavoris = document.getElementById("favoritesSection");
const grilleFavoris = document.getElementById("favoritesGrid");
const compteurFavoris = document.getElementById("favoritesCount");
const labelFavoris = document.getElementById("favLabelMain");
const onglets = document.querySelectorAll(".onglet");

let mapGenres = {};
let favoris = {};
let filmActif = null;
let tousFilms = [];

function classeNote(score) {
  if (score > 7) return "green";
  if (score >= 5) return "amber";
  return "red";
}

function annee(dateString) {
  if (!dateString) return "?";
  return dateString.slice(0, 4);
}

function urlAffiche(path) {
  return path
    ? `https://image.tmdb.org/t/p/w300${path}`
    : "https://via.placeholder.com/300x450?text=No+Image";
}

function genreFilm(film) {
  if (Array.isArray(film.genres) && film.genres.length) {
    return film.genres.map((genre) => genre.name || genre).filter(Boolean);
  }
  if (Array.isArray(film.genre_ids) && film.genre_ids.length) {
    return film.genre_ids.map((id) => mapGenres[id]).filter(Boolean);
  }
  return [];
}

function creerCarte(film, estFavori = false) {
  const classe = classeNote(film.vote_average ?? film.note ?? 0);
  const genres = genreFilm(film).slice(0, 2).join(" • ");
  return `
    <article class="poster-card" data-id="${film.id}" data-source="${film.source || "search"}">
      <div class="poster" style="background-image:url('${urlAffiche(film.poster_path || film.img)}')"></div>
      <button class="heart-toggle ${estFavori ? "active" : ""}" data-action="toggle-favorite" aria-label="Favoris">
        <ion-icon name="${estFavori ? "heart" : "heart-outline"}"></ion-icon>
      </button>
      <div class="poster-info">
        <h3>${film.title || film.name || "Titre inconnu"}</h3>
        <div class="date">${annee(film.release_date || film.date)}</div>
        <div class="rating-badge ${classe}">${(film.vote_average ?? film.note ?? 0).toFixed(1)}</div>
        ${genres ? `<div class="date">${genres}</div>` : ""}
      </div>
    </article>`;
}

function afficherFilms(films) {
  if (!films || !films.length) {
    grille.innerHTML = `<div class="empty">Aucun film trouvé. Essayez une autre recherche.</div>`;
    return;
  }
  grille.innerHTML = films
    .map((film) => creerCarte(film, Boolean(favoris[film.id])))
    .join("");
}

function afficherFavoris() {
  const filmsFavoris = Object.values(favoris);
  grilleFavoris.innerHTML = filmsFavoris.length
    ? filmsFavoris.map((film) => creerCarte(film, true)).join("")
    : `<div class="empty">Vous n'avez pas encore de favoris.</div>`;
  const texteCount =
    filmsFavoris.length > 1
      ? `${filmsFavoris.length} films`
      : `${filmsFavoris.length} film`;
  compteurFavoris.textContent = texteCount;
  labelFavoris.textContent = `Mes favoris (${filmsFavoris.length})`;
  sectionFavoris.classList.toggle("hidden", filmsFavoris.length === 0);
}

function sauvegarderFavoris() {
  localStorage.setItem("cinematchFavorites", JSON.stringify(favoris));
}

function Favoris() {
  try {
    const saved = JSON.parse(localStorage.getItem("cinematchFavorites"));
    if (saved && typeof saved === "object") {
      favoris = saved;
    }
  } catch (error) {
    favoris = {};
  }
}

function basculerFavori(film) {
  if (favoris[film.id]) {
    delete favoris[film.id];
  } else {
    favoris[film.id] = {
      id: film.id,
      title: film.title || film.name,
      poster_path: film.poster_path,
      img: film.img,
      release_date: film.release_date || film.date,
      vote_average: film.vote_average ?? film.note ?? 0,
      overview: film.overview,
      genres: genreFilm(film),
      source: film.source || "search",
    };
  }
  sauvegarderFavoris();
  afficherFilms(tousFilms);
  afficherFavoris();
  mettreAJourEtatFavoriFenetre();
}

function mettreAJourEtatFavoriFenetre() {
  if (!filmActif) return;
  const estFav = Boolean(favoris[filmActif.id]);
  coeurFenetre.classList.toggle("active", estFav);
  coeurFenetre
    .querySelector("ion-icon")
    .setAttribute("name", estFav ? "heart" : "heart-outline");
  document.getElementById("fenetreFavLabel").textContent = estFav
    ? "Retirer des favoris"
    : "Ajouter mes favoris";
}

function ouvrirFenetre(film) {
  filmActif = film;
  titreFenetre.textContent = film.title || film.name || "Titre inconnu";
  afficheFenetre.style.backgroundImage = `url('${urlAffiche(film.poster_path || film.img)}')`;
  descriptionFenetre.textContent =
    film.overview || "Aucun synopsis disponible.";
  noteFenetre.textContent = `Note : ${(film.vote_average ?? film.note ?? 0).toFixed(1)}`;
  genresFenetre.innerHTML = genreFilm(film)
    .map((genre) => `<span>${genre}</span>`)
    .join("");
  mettreAJourEtatFavoriFenetre();
  overlayFenetre.classList.add("show");
}

function fermerFenetre() {
  overlayFenetre.classList.remove("show");
}

function genreFilmApi() {
  return fetch(
    "https://api.themoviedb.org/3/genre/movie/list?language=fr-FR",
    options,
  )
    .then((res) => res.json())
    .then((data) => {
      mapGenres = (data.genres || []).reduce((map, genre) => {
        map[genre.id] = genre.name;
        return map;
      }, {});
    })
    .catch(() => {
      mapGenres = {};
    });
}

function fetchFilms(url) {
  return fetch(url, options)
    .then((res) => res.json())
    .then((data) => data.results || [])
    .catch(() => []);
}

function FilmsParDefaut() {
  const url =
    "https://api.themoviedb.org/3/discover/movie?include_adult=false&include_video=false&language=fr-FR&page=1&sort_by=popularity.desc";
  fetchFilms(url).then((films) => {
    tousFilms = films;
    afficherFilms(tousFilms);
  });
}

function rechercherFilms(requete) {
  const recherche = requete.trim();
  if (!recherche) {
    FilmsParDefaut();
    return;
  }
  const url = `https://api.themoviedb.org/3/search/movie?include_adult=false&language=fr-FR&page=1&query=${encodeURIComponent(
    recherche,
  )}`;
  fetchFilms(url).then((films) => {
    tousFilms = films;
    afficherFilms(tousFilms);
  });
}

function trierParPopularite() {
  tousFilms = [...tousFilms].sort((a, b) => {
    const populariteA = a.popularity ?? 0;
    const populariteB = b.popularity ?? 0;
    return populariteB - populariteA;
  });
  afficherFilms(tousFilms);
}

function trierParNotes() {
  tousFilms = [...tousFilms].sort((a, b) => {
    const noteA = a.vote_average ?? a.note ?? 0;
    const noteB = b.vote_average ?? b.note ?? 0;
    return noteB - noteA;
  });
  afficherFilms(tousFilms);
}

function basculerOnglet(ongletSelectionne) {
  onglets.forEach((element) => {
    element.classList.toggle("active", element === ongletSelectionne);
  });
}

function ClickCarte(event) {
  const boutonFavori = event.target.closest("[data-action='toggle-favorite']");
  if (boutonFavori) {
    const carte = boutonFavori.closest(".poster-card");
    const idFilm = carte?.dataset.id;
    if (!idFilm) return;
    const film =
      tousFilms.find((item) => String(item.id) === idFilm) || favoris[idFilm];
    if (film) {
      basculerFavori(film);
    }
    return;
  }

  const carte = event.target.closest(".poster-card");
  if (!carte) return;
  const idFilm = carte.dataset.id;
  const film =
    tousFilms.find((item) => String(item.id) === idFilm) || favoris[idFilm];
  if (film) {
    ouvrirFenetre(film);
  }
}

btnRech.addEventListener("click", () => rechercherFilms(filmRech.value));
filmRech.addEventListener("keydown", (event) => {
  if (event.key === "Enter") {
    rechercherFilms(filmRech.value);
  }
});
btnFavoris.addEventListener("click", () => {
  sectionFavoris.classList.toggle("hidden");
});
onglets.forEach((onglet) => {
  onglet.addEventListener("click", () => {
    basculerOnglet(onglet);
    const type = onglet.dataset.onglet;
    if (type === "populaires") {
      trierParPopularite();
    } else if (type === "notes") {
      trierParNotes();
    } else {
      afficherFilms(tousFilms);
    }
  });
});
fermetureFenetre.addEventListener("click", fermerFenetre);
overlayFenetre.addEventListener("click", (event) => {
  if (event.target === overlayFenetre) {
    fermerFenetre();
  }
});
coeurFenetre.addEventListener("click", () => {
  if (!filmActif) return;
  basculerFavori(filmActif);
});
grille.addEventListener("click", ClickCarte);
grilleFavoris.addEventListener("click", ClickCarte);

Favoris();
afficherFavoris();
genreFilmApi().then(FilmsParDefaut);
