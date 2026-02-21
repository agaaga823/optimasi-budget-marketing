from pulp import *
import json

B1 = LpVariable("B1", lowBound=5)
B2 = LpVariable("B2", lowBound=5)
B3 = LpVariable("B3", lowBound=5)

model = LpProblem("Optimasi_Budget_Marketing", LpMaximize)
model += 0.6 * B1 + 0.2 * B2 + 0.05 * B3
model += B1 + B2 + B3 == 100

model.solve(PULP_CBC_CMD(msg=False))

result = {
    "status": LpStatus[model.status],
    "B1": B1.varValue,
    "B2": B2.varValue,
    "B3": B3.varValue,
    "Z": value(model.objective)
}

print(json.dumps(result))