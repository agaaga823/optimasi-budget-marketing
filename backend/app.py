from flask import Flask, request, jsonify
from flask_cors import CORS
from pulp import *

app = Flask(__name__)
CORS(app)

@app.route('/optimasi', methods=['POST'])
def optimasi():
    try:
        data = request.get_json()

        # ============================
        # INPUT EFEKTIVITAS
        # ============================
        E1 = float(data.get("E1", 0))
        E2 = float(data.get("E2", 0))
        E3 = float(data.get("E3", 0))

        # ============================
        # INPUT STRATEGI LAMA (MANUAL)
        # ============================
        B1_lama = float(data.get("B1_lama", 0))
        B2_lama = float(data.get("B2_lama", 0))
        B3_lama = float(data.get("B3_lama", 0))

        total_lama = B1_lama + B2_lama + B3_lama

        # VALIDASI AMAN (ANTI FLOAT ERROR)
        if abs(total_lama - 100) > 0.01:
            return jsonify({
                "error": "Total strategi lama harus 100%"
            }), 400

        Z_lama = (E1 * B1_lama) + (E2 * B2_lama) + (E3 * B3_lama)

        # ============================
        # LOWBOUND
        # ============================
        low_bound_option = int(data.get("lowBound", 0))

        if low_bound_option not in [0, 5]:
            return jsonify({
                "error": "LowBound harus 0 atau 5"
            }), 400

        lb = low_bound_option

        # ============================
        # MODEL OPTIMASI
        # ============================
        B1 = LpVariable("B1", lowBound=lb)
        B2 = LpVariable("B2", lowBound=lb)
        B3 = LpVariable("B3", lowBound=lb)

        model = LpProblem("Optimasi_Budget_Marketing", LpMaximize)

        model += E1 * B1 + E2 * B2 + E3 * B3
        model += B1 + B2 + B3 == 100

        model.solve(PULP_CBC_CMD(msg=False))

        result = {
            "status": LpStatus[model.status],

            # Strategi Lama
            "B1_lama": B1_lama,
            "B2_lama": B2_lama,
            "B3_lama": B3_lama,
            "Z_lama": Z_lama,

            # Strategi Optimal
            "B1": B1.varValue,
            "B2": B2.varValue,
            "B3": B3.varValue,
            "Z": value(model.objective)
        }

        return jsonify(result)

    except Exception as e:
        return jsonify({"error": str(e)}), 500


if __name__ == '__main__':
    app.run(host="0.0.0.0", port=5000, debug=True)