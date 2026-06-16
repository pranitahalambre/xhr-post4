const cl = console.log;

const BASE_URL = `https://jsonplaceholder.typicode.com`;
const POST_URL = `${BASE_URL}/posts`;

const postForm = document.getElementById('postForm');
const addPostBtn = document.getElementById('addPostBtn');
const updatePostBtn = document.getElementById('updatePostBtn');
const titleControl = document.getElementById('title');
const bodyControl = document.getElementById('body');
const userIdControl = document.getElementById('userId');
const spinner = document.getElementById('spinner');

let postArr = [];

function snackbar(msg, icon) {
    Swal.fire({
        title: msg,
        icon: icon,
        timer: 3000
    });
}

fetchPosts();

function createPostCards(arr) {
    const postContainer = document.getElementById('postContainer');

    let result = '';

    arr.forEach(post => {
        result += `
            <div class="col-md-3 mb-3" id="${post.id}">
                <div class="card h-100">
                    <div class="card-header">
                        <h3>${post.title}</h3>
                    </div>
                    <div class="card-body">
                        <p>${post.body}</p>
                    </div>
                    <div class="card-footer d-flex justify-content-between">
                        <button onclick="onEdit(this)" class="btn btn-sm btn-outline-primary">
                            Edit
                        </button>

                        <button onclick="onRemove(this)" class="btn btn-sm btn-outline-danger">
                            Remove
                        </button>
                    </div>
                </div>
            </div>`
    });

    postContainer.innerHTML = result;
}

function fetchPosts() {

    spinner.classList.remove('d-none');

    let xhr = new XMLHttpRequest();

    xhr.open("GET", POST_URL);

    xhr.send(null);

    xhr.onload = function () {

        spinner.classList.add('d-none');

        if (xhr.status >= 200 && xhr.status <= 299) {

            let data = JSON.parse(xhr.response);

            postArr = data;

            createPostCards(data.reverse());

        } else {

            snackbar('Failed to fetch posts', 'error');
        }
    };
}

function onPostSubmit(eve) {

    eve.preventDefault();

    let POST_OBJ = {
        title: titleControl.value,
        body: bodyControl.value,
        userId: userIdControl.value
    };

    spinner.classList.remove('d-none');

    let xhr = new XMLHttpRequest();

    xhr.open('POST', POST_URL);

    xhr.setRequestHeader('Content-Type','application/json; charset=UTF-8');

    xhr.send(JSON.stringify(POST_OBJ));

    xhr.onload = function () {

        spinner.classList.add('d-none');

        if (xhr.status >= 200 && xhr.status <= 299) {

            let res = JSON.parse(xhr.response);

            postForm.reset();

            let col = document.createElement('div');

            col.className = 'col-md-3 mb-3';

            col.id = res.id;

            col.innerHTML = `
                <div class="card h-100">
                    <div class="card-header">
                        <h3>${POST_OBJ.title}</h3>
                    </div>

                    <div class="card-body">
                        <p>${POST_OBJ.body}</p>
                    </div>

                    <div class="card-footer d-flex justify-content-between">
                        <button onclick="onEdit(this)"
                            class="btn btn-sm btn-outline-primary">
                            Edit
                        </button>

                        <button onclick="onRemove(this)"
                            class="btn btn-sm btn-outline-danger">
                            Remove
                        </button>
                    </div>
                </div>`;

            const postContainer = document.getElementById('postContainer');

            postContainer.prepend(col);

            snackbar('Post Added Successfully', 'success');

        } else {

            snackbar('Failed to Add Post', 'error');
        }
    };
}

function onEdit(ele) {

    spinner.classList.remove('d-none');

    let EDIT_ID = ele.closest('.col-md-3').id;

    localStorage.setItem('EDI_ID', EDIT_ID);

    let EDIT_URL = `${BASE_URL}/posts/${EDIT_ID}`;

    let xhr = new XMLHttpRequest();

    xhr.open("GET", EDIT_URL);

    xhr.setRequestHeader('Content-Type', 'application/json');

    xhr.send(null);

    xhr.onload = function () {

        spinner.classList.add('d-none');

        if (xhr.status >= 200 && xhr.status <= 299) {

            let EDIT_OBJ = JSON.parse(xhr.response);

            titleControl.value = EDIT_OBJ.title;
            bodyControl.value = EDIT_OBJ.body;
            userIdControl.value = EDIT_OBJ.userId;

            addPostBtn.classList.add('d-none');
            updatePostBtn.classList.remove('d-none');

        } else {

            snackbar('Failed to Fetch Post', 'error');
        }
    };
}

function onPostUpdate() {

    spinner.classList.remove('d-none');

    let UPDATE_ID = localStorage.getItem('EDI_ID');

    let UPDATE_URL = `${BASE_URL}/posts/${UPDATE_ID}`;

    let UPDATED_OBJ = {
        title: titleControl.value,
        body: bodyControl.value,
        userId: userIdControl.value,
        id: UPDATE_ID
    };

    let xhr = new XMLHttpRequest();

    xhr.open('PATCH', UPDATE_URL);

    xhr.setRequestHeader('Content-Type','application/json; charset=UTF-8');

    xhr.send(JSON.stringify(UPDATED_OBJ));

    xhr.onload = function () {

        spinner.classList.add('d-none');

        if (xhr.status >= 200 && xhr.status <= 299) {

            let col = document.getElementById(UPDATE_ID);

            let h3 = col.querySelector('.card-header h3');
            h3.innerText = UPDATED_OBJ.title;

            let p = col.querySelector('.card-body p');
            p.innerText = UPDATED_OBJ.body;

            postForm.reset();

            addPostBtn.classList.remove('d-none');
            updatePostBtn.classList.add('d-none');

            localStorage.removeItem('EDI_ID');

            snackbar('Post Updated Successfully', 'success');

        } else {

            snackbar('Failed to Update Post', 'error');
        }
    };
}

function onRemove(ele) {

    let REMOVE_ID = ele.closest('.col-md-3').id;

    Swal.fire({
        title: 'Are you sure?',
        text: "You want to delete this post!",
        icon: 'warning',
        showCancelButton: true,
        confirmButtonColor: '#d33',
        cancelButtonColor: '#3085d6',
        confirmButtonText: 'Yes, Delete it!'
    }).then((result) => {

        if (result.isConfirmed) {

            spinner.classList.remove('d-none');

            let REMOVE_URL = `${BASE_URL}/posts/${REMOVE_ID}`;

            let xhr = new XMLHttpRequest();

            xhr.open('DELETE', REMOVE_URL);

            xhr.send(null);

            xhr.onload = function () {

                spinner.classList.add('d-none');

                if (xhr.status >= 200 && xhr.status <= 299) {

                    ele.closest('.col-md-3').remove();

                    snackbar('Post Deleted Successfully', 'success');

                } else {

                    snackbar('Failed To Delete Post', 'error');
                }
            };

            xhr.onerror = function () {

                spinner.classList.add('d-none');

                snackbar('Something went wrong', 'error');
            };
        }
    });
}
postForm.addEventListener('submit', onPostSubmit);
updatePostBtn.addEventListener('click', onPostUpdate);