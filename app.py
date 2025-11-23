from flask import Flask, request, jsonify, render_template

app = Flask(__name__)

users = [
    {"name": "Khazra", "pin": 1234, "bank_balance": 10000},
    {"name": "Anabiya", "pin": 4321, "bank_balance": 5000}
]

@app.route('/')
def index():
    return render_template('index.html')

@app.route('/authenticate', methods=['POST'])
def authenticate():
    data = request.get_json()
    name = data.get('name')
    pin = data.get('pin_number')

    user = next((u for u in users if u['name'] == name and u['pin'] == pin), None)

    if user:
        return jsonify({
            "name": user['name'],
            "bank_balance": user['bank_balance']
        })
    else:
        return jsonify({"error": "Invalid credentials"}), 401

@app.route('/deposit', methods=['POST'])
def deposit():
    data = request.get_json()
    name = data.get('name')
    amount = data.get('deposit_amount')

    user = next((u for u in users if u['name'] == name), None)

    if user:
        user['bank_balance'] += amount
        return jsonify({
            "name": user['name'],
            "bank_balance": user['bank_balance']
        })
    else:
        return jsonify({"error": "User not found"}), 404

@app.route('/bank-transfer', methods=['POST'])
def bank_transfer():
    data = request.get_json()
    sender_name = data.get('sender_name')
    recipient_name = data.get('recipient_name')
    amount = data.get('transfer_amount')

    sender = next((u for u in users if u['name'] == sender_name), None)
    recipient = next((u for u in users if u['name'] == recipient_name), None)

    if not sender:
        return jsonify({"error": "Sender not found"}), 404
    if not recipient:
        return jsonify({"error": "Recipient not found"}), 404

    if sender['bank_balance'] < amount:
        return jsonify({"error": "Insufficient funds"}), 400

    sender['bank_balance'] -= amount
    recipient['bank_balance'] += amount

    return jsonify({
        "sender": {
            "name": sender['name'],
            "bank_balance": sender['bank_balance']
        },
        "recipient": {
            "name": recipient['name'],
            "bank_balance": recipient['bank_balance']
        }
    })

if __name__ == '__main__':
    app.run(debug=True)
