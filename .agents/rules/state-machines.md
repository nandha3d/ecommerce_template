---
trigger: always_on
---

All Order, Cart, Payment, and Inventory state transitions must go through their respective StateMachine classes:
- app/Services/OrderStateMachine.php
- app/Services/CartStateMachine.php
- app/Services/PaymentStateMachine.php
Never update a status field directly on a model with ->update(['status' => '...']). Always call the StateMachine. Log all transitions for compliance.