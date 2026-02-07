const API = "http://localhost:5000/api/products";

window.onload = function () {
    document.getElementById("user").innerText =
        localStorage.getItem("username");
};

function loadProducts() {
    fetch(API + "/read/" + localStorage.getItem("user_id"), {
        headers: {
            "Authorization": "Bearer " + localStorage.getItem("token")
        }
    }).then(res => res.json()).then(data => {
        let rows = "";
        data.forEach(p => {
            rows += `<tr>
                <td>${p.id}</td>
                <td>${p.name}</td>
                <td>${p.price}</td>
                <td>${p.quantity}</td>
                <td>
                <button onclick="editProduct(${p.id},'${p.name}',${p.price},${p.quantity})">Edit</button>
                <button onclick="deleteProduct(${p.id})">Delete</button>
                </td>
            </tr>`;
        });
        document.getElementById("tableBody").innerHTML = rows;
    });
}

function addProduct() {
    fetch(API + "/create", {
        method: "POST",
        headers: {
            "Content-Type": "application/json",
            "Authorization": "Bearer " + localStorage.getItem("token")
        },
        body: JSON.stringify({
            name: document.getElementById("name").value,
            price: document.getElementById("price").value,
            quantity: document.getElementById("quantity").value,
            user_id: localStorage.getItem("user_id")
        })
    }).then(() => {
        clearForm();
        loadProducts();
});
}

function editProduct(id, name, price, quantity) {
    document.getElementById("pid").value = id;
    document.getElementById("name").value = name;
    document.getElementById("price").value = price;
    document.getElementById("quantity").value = quantity;
}

function updateProduct() {
    const id = document.getElementById("pid").value;
    fetch(API + "/update/" + id, {
        method: "PUT",
        headers: {
            "Content-Type": "application/json",
            "Authorization": "Bearer " + localStorage.getItem("token")
        },
        body: JSON.stringify({
            name: document.getElementById("name").value,
            price: document.getElementById("price").value,
            quantity: document.getElementById("quantity").value
        })
    }).then(() => {
        clearForm();
        loadProducts();
    });
}


function deleteProduct(id) {
    fetch(API + "/delete/" + id, {
        method: "DELETE",
        headers: {
            "Authorization": "Bearer " + localStorage.getItem("token")
        }
    }).then(res => res.json()).then(data => {
        alert(data.message);
        loadProducts();
    });
}

function clearForm() {
    document.getElementById("pid").value = "";
    document.getElementById("name").value = "";
    document.getElementById("price").value = "";
    document.getElementById("quantity").value = "";
}
loadProducts();

function logout() {
    localStorage.removeItem("username");
    window.location = "login.html";
}