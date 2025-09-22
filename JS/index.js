const filmsUrl = "http://localhost:3000/films";  
const ticketsUrl = "http://localhost:3000/tickets";

const filmsList = document.getElementById("films");
const poster = document.getElementById("poster");
const title = document.getElementById("title");
const description = document.getElementById("description");
const runtime = document.getElementById("runtime");
const showtime = document.getElementById("showtime");
const availableTickets = document.getElementById("available-tickets");
const buyBtn = document.getElementById("buy-ticket");

let currentFilm = null;


fetch("http://localhost:3000/films")
  .then(res => res.json())
  .then(films => {
    filmsList.innerHTML = ""; 
    films.forEach(film => renderFilmItem(film));

    
    if (films.length > 0) {
      showFilmDetails(films[0]);
    }
  });


function renderFilmItem(film) {
  const li = document.createElement("li");
  li.textContent = film.title;
  li.classList.add("film", "item");

  if (film.capacity - film.tickets_sold === 0) {
    li.classList.add("sold-out");
  }

  
  li.addEventListener("click", () => showFilmDetails(film));

  
  const deleteBtn = document.createElement("button");
  deleteBtn.textContent = "❎";
  deleteBtn.addEventListener("click", () => deleteFilm(film, li));
  li.appendChild(deleteBtn);

  filmsList.appendChild(li);
}


function showFilmDetails(film) {
  currentFilm = film;
  poster.src = film.poster;
  title.textContent = film.title;
  description.textContent = film.description;
  runtime.textContent = film.runtime;
  showtime.textContent = film.showtime;
  updateAvailableTickets();

const remaining = film.capacity - film.tickets_sold;

  
  if (remaining === 0) {
    buyBtn.textContext = "Sold Out";
    buyBtn.disabled = true;

 const li = [...filmsList.children].find(
      li => li.firstChild.textContent === film.title
    );

    if (li) li.classList.add("sold-out");
  } else {
    buyBtn.textContent = "Buy Ticket";
    buyBtn.disabled = false;
  }

  }


function updateAvailableTickets() {
  const remaining = currentFilm.capacity - currentFilm.tickets_sold;
  availableTickets.textContent = remaining;
}


buyBtn.addEventListener("click", () => {
  if (!currentFilm) return;

  const remaining = currentFilm.capacity - currentFilm.tickets_sold;
  if (remaining > 0) {
    const updated = currentFilm.tickets_sold + 1;

    
    fetch(`${filmsUrl}/${currentFilm.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ tickets_sold: updated })
    })
      .then(res => res.json())
      .then(updatedFilm => {
        currentFilm = updatedFilm;
        updateAvailableTickets();

        
        fetch(ticketsUrl, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            film_id: currentFilm.id,
            number_of_tickets: 1
          })
        });

        if (currentFilm.capacity - currentFilm.tickets_sold === 0) {
          buyBtn.textContent = "Sold Out";
          buyBtn.disabled = true;

          
          const li = [...filmsList.children].find(
            li => li.firstChild.textContent === currentFilm.title
          );
          if (li) li.classList.add("sold-out");
        }
      });
  }
});


function deleteFilm(film, liElement) {
  fetch(`${filmsUrl}/${film.id}`, { method: "DELETE" })
    .then(() => liElement.remove());
}
