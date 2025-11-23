document.addEventListener('DOMContentLoaded', () => {
    const authSection = document.getElementById('auth-section');
    const userSection = document.getElementById('user-section');
    const authForm = document.getElementById('auth-form');
    const depositForm = document.getElementById('deposit-form');
    const transferForm = document.getElementById('transfer-form');
    const welcomeMessage = document.getElementById('welcome-message');
    const balanceSpan = document.getElementById('balance');
    const authError = document.getElementById('auth-error');
    const actionError = document.getElementById('action-error');
    const messageBox = document.getElementById('message-box');

    let currentUser = null;

    authForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        const name = document.getElementById('name').value;
        const pin = parseInt(document.getElementById('pin').value);

        const response = await fetch('/authenticate', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ name, pin_number: pin })
        });

        const data = await response.json();

        if (response.ok) {
            currentUser = data;
            updateUI();
        } else {
            showError(authError, data.error);
        }
    });

    depositForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        const amount = parseFloat(document.getElementById('deposit-amount').value);

        const response = await fetch('/deposit', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ name: currentUser.name, deposit_amount: amount })
        });

        const data = await response.json();
        if (response.ok) {
            currentUser = data;
            updateUI();
            showMessage(`Successfully deposited ${amount}.`);
        } else {
            showError(actionError, data.error);
        }
    });

    transferForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        const recipientName = document.getElementById('recipient-name').value;
        const amount = parseFloat(document.getElementById('transfer-amount').value);

        const response = await fetch('/bank-transfer', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                sender_name: currentUser.name,
                recipient_name: recipientName,
                transfer_amount: amount
            })
        });

        const data = await response.json();

        if (response.ok) {
            currentUser = data.sender;
            updateUI();
            
            // Show success message for the transfer
            showMessage(`Successfully transferred $${amount.toFixed(2)} to ${recipientName}. Your new balance is $${currentUser.bank_balance.toFixed(2)}.`);
            showMessage(`Recipient ${recipientName}'s new balance is $${data.recipient.bank_balance.toFixed(2)}.`, true);

        } else {
            showError(actionError, data.error);
        }
    });

    function updateUI() {
        if (currentUser) {
            authSection.style.display = 'none';
            userSection.style.display = 'block';
            welcomeMessage.textContent = `Welcome, ${currentUser.name}!`;
            balanceSpan.textContent = `$${currentUser.bank_balance.toFixed(2)}`;
            authError.style.display = 'none';
            actionError.style.display = 'none';
            messageBox.style.display = 'none';
        } else {
            authSection.style.display = 'block';
            userSection.style.display = 'none';
        }
    }

    function showError(element, message) {
        element.textContent = message;
        element.style.display = 'block';
        setTimeout(() => {
            element.style.display = 'none';
        }, 3000);
    }

    function showMessage(message, append = false) {
        if (append) {
            messageBox.textContent += `\n${message}`;
        } else {
            messageBox.textContent = message;
        }
        messageBox.style.display = 'block';
        setTimeout(() => {
            messageBox.style.display = 'none';
        }, 5000);
    }
});