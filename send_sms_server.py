
from flask import Flask, request, jsonify
from flask_cors import CORS
from twilio.rest import Client
from flask_cors import CORS


app = Flask(__name__)
CORS(app)
CORS(app)

# Replace with your Twilio credentials
account_sid = 'ACb74e2f09de8c882f3b93c785bf2f9fd4'
auth_token = 'b98180679c3e2ac0c20f2b326604092a'
twilio_number = '+18336973206'

client = Client(account_sid, auth_token)

@app.route('/send-sms', methods=['POST'])
def send_sms():
    data = request.json
    to_number = data.get('to')
    message = data.get('message', 'Emergency! Counter > 10.')
    if not to_number:
        return jsonify({'error': 'No destination number provided'}), 400
    try:
        msg = client.messages.create(
            body=message,
            from_=twilio_number,
            to=to_number
        )
        return jsonify({'status': 'sent', 'sid': msg.sid})
    except Exception as e:
        return jsonify({'error': str(e)}), 500

if __name__ == '__main__':
    app.run(port=5000)