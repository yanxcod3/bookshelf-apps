let books = [];
let editingBookId = null;

function generateId() {
    return Date.now().toString();
}

// Mengambil data dari localStorage
function loadBooksFromStorage() {
    const storedBooks = localStorage.getItem('bookshelf-books');
    if (storedBooks) {
        books = JSON.parse(storedBooks);
    }
}

// Menyimpan data ke localStorage
function saveBooksToStorage() {
    localStorage.setItem('bookshelf-books', JSON.stringify(books));
}

// Render buku ke dalam list yang sesuai
function renderBooks() {
    const incompleteBookList = document.getElementById('incompleteBookList');
    const completeBookList = document.getElementById('completeBookList');

    incompleteBookList.innerHTML = '';
    completeBookList.innerHTML = '';
    
    books.forEach(book => {
        const bookElement = createBookElement(book);
        
        if (book.isComplete) {
        completeBookList.appendChild(bookElement);
        } else {
        incompleteBookList.appendChild(bookElement);
        }
    });
}

// Elemen HTML untuk satu buku
function createBookElement(book) {
    const bookDiv = document.createElement('div');
    bookDiv.setAttribute('data-bookid', book.id);
    bookDiv.setAttribute('data-testid', 'bookItem');
    
    const title = document.createElement('h3');
    title.setAttribute('data-testid', 'bookItemTitle');
    title.textContent = book.title;
    
    const author = document.createElement('p');
    author.setAttribute('data-testid', 'bookItemAuthor');
    author.textContent = `Penulis: ${book.author}`;
    
    const year = document.createElement('p');
    year.setAttribute('data-testid', 'bookItemYear');
    year.textContent = `Tahun: ${book.year}`;
    
    const buttonContainer = document.createElement('div');
    
    const toggleButton = document.createElement('button');
    toggleButton.setAttribute('data-testid', 'bookItemIsCompleteButton');
    toggleButton.textContent = book.isComplete ? 'Belum selesai dibaca' : 'Selesai dibaca';
    toggleButton.addEventListener('click', () => toggleBookStatus(book.id));
    
    const deleteButton = document.createElement('button');
    deleteButton.setAttribute('data-testid', 'bookItemDeleteButton');
    deleteButton.textContent = 'Hapus Buku';
    deleteButton.addEventListener('click', () => deleteBook(book.id));
    
    const editButton = document.createElement('button');
    editButton.setAttribute('data-testid', 'bookItemEditButton');
    editButton.textContent = 'Edit Buku';
    editButton.addEventListener('click', () => editBook(book.id));
    
    buttonContainer.appendChild(toggleButton);
    buttonContainer.appendChild(deleteButton);
    buttonContainer.appendChild(editButton);
    
    bookDiv.appendChild(title);
    bookDiv.appendChild(author);
    bookDiv.appendChild(year);
    bookDiv.appendChild(buttonContainer);
    
    return bookDiv;
}

// Tambah buku baru atau update buku yang sedang diedit
function addOrUpdateBook(title, author, year, isComplete) {
    if (editingBookId) {
        const bookIndex = books.findIndex(book => book.id === editingBookId);
        if (bookIndex !== -1) {
        books[bookIndex] = {
            ...books[bookIndex],
            title,
            author,
            year: parseInt(year),
            isComplete
        };
        }
        editingBookId = null;
    } else {
        const newBook = {
        id: generateId(),
        title,
        author,
        year: parseInt(year),
        isComplete
        };
        books.push(newBook);
    }
    
    saveBooksToStorage();
    renderBooks();
    resetForm();
}

// Toggle status buku
function toggleBookStatus(bookId) {
    const bookIndex = books.findIndex(book => book.id === bookId);
    if (bookIndex !== -1) {
        books[bookIndex].isComplete = !books[bookIndex].isComplete;
        saveBooksToStorage();
        renderBooks();
    }
}

// Hapus buku
function deleteBook(bookId) {
    if (confirm('Apakah Anda yakin ingin menghapus buku ini?')) {
        books = books.filter(book => book.id !== bookId);
        saveBooksToStorage();
        renderBooks();
    }
}

// Edit buku
function editBook(bookId) {
    const book = books.find(book => book.id === bookId);
    if (book) {
        editingBookId = bookId;

        document.getElementById('bookFormTitle').value = book.title;
        document.getElementById('bookFormAuthor').value = book.author;
        document.getElementById('bookFormYear').value = book.year;
        document.getElementById('bookFormIsComplete').checked = book.isComplete;
        
        updateSubmitButtonText();
        document.getElementById('bookForm').scrollIntoView({ behavior: 'smooth' });
    }
}

// Reset form
function resetForm() {
    document.getElementById('bookForm').reset();
    editingBookId = null;
    updateSubmitButtonText();
}

// Update teks tombol submit
function updateSubmitButtonText() {
    const submitButton = document.getElementById('bookFormSubmit');
    const isCompleteCheckbox = document.getElementById('bookFormIsComplete');
    const span = submitButton.querySelector('span');
    
    if (editingBookId) {
        span.textContent = isCompleteCheckbox.checked ? 'Selesai dibaca' : 'Belum selesai dibaca';
        submitButton.innerHTML = `Update Buku ke rak <span>${span.textContent}</span>`;
    } else {
        span.textContent = isCompleteCheckbox.checked ? 'Selesai dibaca' : 'Belum selesai dibaca';
        submitButton.innerHTML = `Masukkan Buku ke rak <span>${span.textContent}</span>`;
    }
}

// Search buku berdasarkan judul
function searchBooks(searchTitle) {
    const incompleteBookList = document.getElementById('incompleteBookList');
    const completeBookList = document.getElementById('completeBookList');
    
    incompleteBookList.innerHTML = '';
    completeBookList.innerHTML = '';
    
    const filteredBooks = searchTitle.trim() === '' ? books : books.filter(book => 
        book.title.toLowerCase().includes(searchTitle.toLowerCase())
    );
    
    filteredBooks.forEach(book => {
        const bookElement = createBookElement(book);
        
        if (book.isComplete) {
            completeBookList.appendChild(bookElement);
        } else {
            incompleteBookList.appendChild(bookElement);
        }
    });
}

document.addEventListener('DOMContentLoaded', function() {
    loadBooksFromStorage();
    renderBooks();
    
    document.getElementById('bookForm').addEventListener('submit', function(e) {
        e.preventDefault();
        
        const title = document.getElementById('bookFormTitle').value.trim();
        const author = document.getElementById('bookFormAuthor').value.trim();
        const year = document.getElementById('bookFormYear').value.trim();
        const isComplete = document.getElementById('bookFormIsComplete').checked;
        
        if (title && author && year) {
        addOrUpdateBook(title, author, year, isComplete);
        }
    });
    
    document.getElementById('bookFormIsComplete').addEventListener('change', updateSubmitButtonText);
    
    document.getElementById('searchBook').addEventListener('submit', function(e) {
        e.preventDefault();
        const searchTitle = document.getElementById('searchBookTitle').value.trim();
        searchBooks(searchTitle);
    });
});