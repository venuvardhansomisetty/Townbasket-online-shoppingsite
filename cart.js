// ===== reading the cart out of localStorage =====

function getCart() {
    var text = localStorage.getItem('cart');

    if (text === null || text === "") {
        return [];
    }

    var itemStrings = text.split('|');
    var cart = [];

    for (var i = 0; i < itemStrings.length; i++) {
        var parts = itemStrings[i].split(',');
        cart.push({
            name: parts[0],
            price: parseInt(parts[1]),
            unit: parts[2],
            qty: parseInt(parts[3])
        });
    }

    return cart;
}

// ===== saving the cart back into localStorage =====

function saveCart(cart) {
    var itemStrings = [];

    for (var i = 0; i < cart.length; i++) {
        var item = cart[i];
        itemStrings.push(item.name + "," + item.price + "," + item.unit + "," + item.qty);
    }

    var text = itemStrings.join('|');
    localStorage.setItem('cart', text);
}

// ===== called when ADD is clicked =====

function addToCart(button, name, price, unit) {
    var form = button.closest('form');
    var qtyInput = form.querySelector('input[type="number"]');
    var qty = parseInt(qtyInput.value);

    var cart = getCart();
    var found = null;

    for (var i = 0; i < cart.length; i++) {
        if (cart[i].name === name) {
            found = cart[i];
        }
    }

    if (found) {
        found.qty = found.qty + qty;
    } else {
        cart.push({ name: name, price: price, unit: unit, qty: qty });
    }

    saveCart(cart);
    alert(name + " added to cart!");
}

// ===== remove one item from cart =====

function removeFromCart(name) {
    var cart = getCart();
    var newCart = [];

    for (var i = 0; i < cart.length; i++) {
        if (cart[i].name !== name) {
            newCart.push(cart[i]);
        }
    }

    saveCart(newCart);
    renderCart();
}

// ===== draw the cart table on cart.html =====

function renderCart() {
    var tbody = document.getElementById('cart-body');
    if (!tbody) {
        return;
    }

    var cart = getCart();
    tbody.innerHTML = "";
    var total = 0;

    var freeDeliveryMsg = document.getElementById('free-delivery-msg');

    if (cart.length === 0) {
        tbody.innerHTML = "<tr><td colspan='5' class='text-center text-muted'>Your cart is empty!</td></tr>";
        var totalSpan = document.getElementById('cart-total');
        if (totalSpan) totalSpan.textContent = "₹ 0";
        if (freeDeliveryMsg) freeDeliveryMsg.innerText = "";
        return;
    }

    for (var i = 0; i < cart.length; i++) {
        var item = cart[i];
        var subtotal = item.price * item.qty;
        total = total + subtotal;

        var row = "<tr>" +
            "<td>" + item.name + "</td>" +
            "<td>₹ " + item.price + "</td>" +
            "<td>" + item.qty + "</td>" +
            "<td>₹ " + subtotal + "</td>" +
            "<td><button class='btn btn-sm btn-danger' onclick=\"removeFromCart('" + item.name + "')\">Remove</button></td>" +
            "</tr>";

        tbody.innerHTML = tbody.innerHTML + row;
    }

    var totalSpan = document.getElementById('cart-total');
    if (totalSpan) {
        totalSpan.textContent = "₹ " + total;
    }

    if (freeDeliveryMsg) {
        if (total >= 500) {
            freeDeliveryMsg.innerText = "🎉 Congratulations! You qualify for FREE delivery!";
            freeDeliveryMsg.style.color = "green";
        } else {
            var leftAmount = 500 - total;
            freeDeliveryMsg.innerText = "Add ₹ " + leftAmount + " more to get Free Delivery!";
            freeDeliveryMsg.style.color = "red";
        }
    }
}

// ===== place order: move cart into orders, then clear cart =====

function placeOrder() {
    var cart = getCart();

    if (cart.length === 0) {
        alert("Your cart is empty!");
        return;
    }

    var total = 0;
    var itemStrings = [];

    for (var i = 0; i < cart.length; i++) {
        var item = cart[i];
        total = total + (item.price * item.qty);
        itemStrings.push(item.name + "," + item.price + "," + item.unit + "," + item.qty);
    }

    var itemsText = itemStrings.join('|');
    var orderText = "TB-" + Math.floor(100000 + Math.random() * 900000) + "~" + new Date().toLocaleDateString() + "~" + itemsText + "~" + total;

    var existingOrders = localStorage.getItem('orders');
    var newOrders;

    if (existingOrders === null || existingOrders === "") {
        newOrders = orderText;
    } else {
        newOrders = orderText + ";" + existingOrders;
    }

    localStorage.setItem('orders', newOrders);
    localStorage.removeItem('cart');
    alert("Order placed successfully!");
    window.location.href = "myorders.html";
}

// ===== NEW FUNCTION: REMOVE AN ORDER =====

function removeOrder(orderId) {
    // 1. Get the main orders text from browser notebook memory
    var text = localStorage.getItem('orders');
    if (text === null || text === "") {
        return;
    }

    // 2. Break orders apart by semicolons into a temporary array list
    var orderStrings = text.split(';');
    var remainingOrdersArray = [];

    // 3. Loop over them using a simple loop
    for (var i = 0; i < orderStrings.length; i++) {
        if (orderStrings[i] !== "") {
            var orderParts = orderStrings[i].split('~');
            var currentId = orderParts[0];

            // If it doesn't match the one we want to delete, keep it!
            if (currentId !== orderId) {
                remainingOrdersArray.push(orderStrings[i]);
            }
        }
    }

    // 4. Glue remaining strings back with semicolons
    var updatedText = remainingOrdersArray.join(';');

    // 5. Save back to the browser memory filing cabinet
    localStorage.setItem('orders', updatedText);

    // 6. Instantly redraw the container list on screen layout
    renderOrders();
}

// ===== show past orders on myorders.html =====

function renderOrders() {
    var container = document.getElementById('orders-container');
    if (!container) {
        return;
    }

    var text = localStorage.getItem('orders');

    if (text === null || text === "") {
        container.innerHTML = "<div class='alert alert-info text-center'>You haven't placed any orders yet.</div>";
        return;
    }

    var orderStrings = text.split(';');
    container.innerHTML = "";

    for (var i = 0; i < orderStrings.length; i++) {
        if (orderStrings[i] !== "") {
            var orderParts = orderStrings[i].split('~');
            var id = orderParts[0];
            var date = orderParts[1];
            var itemsText = orderParts[2];
            var total = orderParts[3];

            var itemStrings = itemsText.split('|');
            var itemsHtml = "";

            for (var j = 0; j < itemStrings.length; j++) {
                if (itemStrings[j] !== "") {
                    var fields = itemStrings[j].split(',');
                    var name = fields[0];
                    var price = parseInt(fields[1]);
                    var qty = parseInt(fields[3]);
                    itemsHtml = itemsHtml + "<li>" + name + " x " + qty + " = ₹ " + (price * qty) + "</li>";
                }
            }

            // ADDED A BUTTON: onclick="removeOrder('" + id + "')"
            var block = "<div class='card mb-4 border-success'>" +
                "<div class='card-header bg-success text-white d-flex justify-content-between align-items-center'>" +
                    "<span><strong>Order ID:</strong> " + id + "</span>" +
                    "<span><strong>Date:</strong> " + date + "</span>" +
                "</div>" +
                "<div class='card-body bg-white text-dark'>" +
                    "<h5>Items Purchased:</h5>" +
                    "<ul>" + itemsHtml + "</ul>" +
                    "<hr>" +
                    "<div class='d-flex justify-content-between align-items-center flex-wrap'>" +
                        "<button class='btn btn-sm btn-outline-danger' onclick=\"removeOrder('" + id + "')\">Cancel / Delete Order</button>" +
                        "<h5 class='text-success mb-0'>Total Bill Paid: ₹ " + total + "</h5>" +
                    "</div>" +
                "</div>" +
                "</div>";

            container.innerHTML = container.innerHTML + block;
        }
    }
}

// ===== run automatically when any page loads =====

document.addEventListener('DOMContentLoaded', function () {
    renderCart();
    renderOrders();
});
