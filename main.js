// Do your work here...
const books = [];
const RENDER_EVENT = "render-book";
const SAVED_EVENT = "saved-book";
const STORAGE_KEY = "book_APPS";

function generateId() {
  return +new Date();
}

function generatebookObject(id, title, author, year, isComplete) {
  return {
    id,
    title,
    author,
    year,
    isComplete,
  };
}

function findbook(bookId) {
  bookId = Number(bookId);
  for (const bookItem of books) {
    if (bookItem.id === bookId) {
      return bookItem;
    }
  }
  return null;
}

function findbookIndex(bookId) {
  bookId = Number(bookId);
  for (let index = 0; index < books.length; index++) {
    if (books[index].id === bookId) {
      return index;
    }
  }
  return -1;
}

function isStorageExist() {
  if (typeof Storage === "undefined") {
    alert("Browser Kamu tidak mendukung local storage");
    return false;
  }
  return true;
}

function saveData() {
  if (isStorageExist()) {
    const parsed = JSON.stringify(books);
    localStorage.setItem(STORAGE_KEY, parsed);
    document.dispatchEvent(new Event(SAVED_EVENT));
  }
}

function loadDataFromStorage() {
  const serializedData = localStorage.getItem(STORAGE_KEY);
  let data = JSON.parse(serializedData);

  if (Array.isArray(data)) {
    books.length = 0;
    for (const book of data) {
      books.push(book);
    }
  }
  document.dispatchEvent(new Event(RENDER_EVENT));
}

function makebook(bookObject) {
  const container = document.createElement("div");
  container.setAttribute("data-bookid", bookObject.id);
  container.setAttribute("data-testid", "bookItem");

  const textTitle = document.createElement("h3");
  textTitle.setAttribute("data-testid", "bookItemTitle");
  textTitle.innerText = bookObject.title;

  const textAuthor = document.createElement("p");
  textAuthor.setAttribute("data-testid", "bookItemAuthor");
  textAuthor.innerText = `Penulis: ${bookObject.author}`;

  const textYear = document.createElement("p");
  textYear.setAttribute("data-testid", "bookItemYear");
  textYear.innerText = `Tahun: ${bookObject.year}`;

  const actionDiv = document.createElement("div");

  if (bookObject.isComplete) {
    const unCompletedButton = document.createElement("button");
    unCompletedButton.setAttribute("data-testid", "bookItemIsCompleteButton");
    unCompletedButton.innerText = "Belum selesai dibaca";
    unCompletedButton.addEventListener("click", function () {
      unCompletedTaskButton(bookObject.id);
    });

    const deleteButton = document.createElement("button");
    deleteButton.setAttribute("data-testid", "bookItemDeleteButton");
    deleteButton.innerText = "Hapus Buku";
    deleteButton.addEventListener("click", function () {
      removeTaskCompleted(bookObject.id);
    });

    const editButton = document.createElement("button");
    editButton.setAttribute("data-testid", "bookItemEditButton");
    editButton.innerText = "Edit Buku";
    editButton.addEventListener("click", function () {
      fillFormForEdit(bookObject);
    });

    actionDiv.append(unCompletedButton, deleteButton, editButton);
  } else {
    const completedButton = document.createElement("button");
    completedButton.setAttribute("data-testid", "bookItemIsCompleteButton");
    completedButton.innerText = "Selesai dibaca";
    completedButton.addEventListener("click", function () {
      completedTaskButton(bookObject.id);
    });

    const deleteButton = document.createElement("button");
    deleteButton.setAttribute("data-testid", "bookItemDeleteButton");
    deleteButton.innerText = "Hapus Buku";
    deleteButton.addEventListener("click", function () {
      removeTaskCompleted(bookObject.id);
    });

    const editButton = document.createElement("button");
    editButton.setAttribute("data-testid", "bookItemEditButton");
    editButton.innerText = "Edit Buku";
    editButton.addEventListener("click", function () {
      fillFormForEdit(bookObject);
    });

    actionDiv.append(completedButton, deleteButton, editButton);
  }

  container.append(textTitle, textAuthor, textYear, actionDiv);
  return container;
}

function addbook() {
  const titlebook = document.getElementById("bookFormTitle").value;
  const authorbook = document.getElementById("bookFormAuthor").value;
  const year = parseInt(document.getElementById("bookFormYear").value);
  const isComplete = document.getElementById("bookFormIsComplete").checked;

  const generatedID = generateId();
  const bookObject = generatebookObject(
    generatedID,
    titlebook,
    authorbook,
    year,
    isComplete
  );
  books.push(bookObject);

  document.dispatchEvent(new Event(RENDER_EVENT));
  saveData();
}

function completedTaskButton(bookId) {
  const bookTarget = findbook(bookId);
  if (bookTarget == null) return;
  bookTarget.isComplete = true;
  document.dispatchEvent(new Event(RENDER_EVENT));
  saveData();
}

function removeTaskCompleted(bookId) {
  const bookTarget = findbookIndex(bookId);

  const yakin = confirm(`Anda akan menghapusnya?`);
  if (yakin) {
    if (bookTarget === -1) return;
    books.splice(bookTarget, 1);
  } else {
    return;
  }
  document.dispatchEvent(new Event(RENDER_EVENT));
  saveData();
}

function unCompletedTaskButton(bookId) {
  const bookTarget = findbook(bookId);
  if (bookTarget == null) return;
  bookTarget.isComplete = false;
  document.dispatchEvent(new Event(RENDER_EVENT));
  saveData();
}

let editingBookId = null; // Track which book is being edited

function fillFormForEdit(book) {
  document.getElementById("bookFormTitle").value = book.title;
  document.getElementById("bookFormAuthor").value = book.author;
  document.getElementById("bookFormYear").value = book.year;
  document.getElementById("bookFormIsComplete").checked = book.isComplete;
  editingBookId = book.id;
  document.getElementById("bookFormSubmit").innerText = "Update Buku";
}

function resetForm() {
  document.getElementById("bookFormTitle").value = "";
  document.getElementById("bookFormAuthor").value = "";
  document.getElementById("bookFormYear").value = "";
  document.getElementById("bookFormIsComplete").checked = false;
  editingBookId = null;
  document.getElementById("bookFormSubmit").innerText = "Tambah Buku";
}

function updateBook() {
  const titlebook = document.getElementById("bookFormTitle").value;
  const authorbook = document.getElementById("bookFormAuthor").value;
  const year = parseInt(document.getElementById("bookFormYear").value);
  const isComplete = document.getElementById("bookFormIsComplete").checked;

  const bookIndex = findbookIndex(editingBookId);
  if (bookIndex !== -1) {
    books[bookIndex] = generatebookObject(
      editingBookId,
      titlebook,
      authorbook,
      year,
      isComplete
    );
    document.dispatchEvent(new Event(RENDER_EVENT));
    saveData();
    resetForm();
  }
}

// Update form submit event
document.addEventListener("DOMContentLoaded", function () {
  const submitForm = document.getElementById("bookForm");
  const submitButton = document.getElementById("bookFormSubmit");

  submitForm.addEventListener("submit", function (event) {
    event.preventDefault();
    if (editingBookId) {
      updateBook();
    } else {
      addbook();
    }
  });

  const searchForm = document.getElementById("searchBook");
  searchForm.addEventListener("submit", function (event) {
    event.preventDefault();
    const searchTitle = document
      .getElementById("searchBookTitle")
      .value.toLowerCase();

    const bookTitles = document.querySelectorAll(
      '[data-testid="bookItemTitle"]'
    );
    for (const bookTitle of bookTitles) {
      if (bookTitle.innerText.toLowerCase().includes(searchTitle)) {
        bookTitle.parentElement.style.display = "";
      } else {
        bookTitle.parentElement.style.display = "none";
      }
    }
  });

  if (isStorageExist()) {
    loadDataFromStorage();
  }
});

document.addEventListener(SAVED_EVENT, function () {
  console.log(localStorage.getItem(STORAGE_KEY));
});

document.addEventListener(RENDER_EVENT, function () {
  const uncompletedbookList = document.getElementById("incompleteBookList");
  uncompletedbookList.innerHTML = "";

  const completedbookList = document.getElementById("completeBookList");
  completedbookList.innerHTML = "";

  for (const bookItem of books) {
    const bookElement = makebook(bookItem);
    if (!bookItem.isComplete) {
      uncompletedbookList.append(bookElement);
    } else {
      completedbookList.append(bookElement);
    }
  }
});
