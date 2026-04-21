# China/Korea Import Supplier Roadmap for Motors + High-Demand Parts

## Context
Supporting ROBAA-18 monetization Phase 0/1. Focus: motors (DC gear, stepper NEMA17/23, servo MG90S/MG996R, BLDC), high-demand parts (LiPo batteries, encoders, ultrasonic/HC-SR04/imu MPU6050 sensors). Goal: repair TAT <=5 business days, rental availability >95%.

Prioritized lanes for cost (China primary), speed (stock eComm), reliability (tested suppliers).

## Prioritized Supplier Lanes

### 1. Primary: Bulk/Custom - Alibaba Gold Suppliers (Shanghai/Shenzhen)
   - **Suppliers**:
     | Name | Website | Categories | MOQ | Payment | Strengths |
     |------|---------|------------|-----|---------|-----------|
     | Changzhou Leili Motor | alibaba.com | Stepper/DC/BLDC | 100+ | T/T, PayPal | Industrial grade, CE certs, Korea exports |
     | Shenzhen JGA | alibaba.com | Gear DC/servo | 50 | Alibaba Trade | Low cost, fast samples |
     | Nidec China | alibaba.com | Precision motors | 200 | L/C | High reliability, automotive qual |
   - **Lead Times**: Samples 7-10d air, bulk 15-25d sea/air to Korea (Incheon).
   - **SLA**: 95% on-time, fallback if >10d delay.

### 2. Secondary: Fast Ship Stock - eCommerce (3-7d DHL/UPS to Korea)
   | Name | Location | Website | Categories | Lead Time | Strengths |
   |------|----------|---------|------------|-----------|-----------|
   | Waveshare | Shenzhen | waveshare.com | Motors/sensors/IMU | 3-5d | Edu robotics kits, Raspberry Pi compat, stock |
   | Banggood | Guangzhou | banggood.com | Servos/BLDC/LiPo | 5-7d | Cheap bulk, Korea warehouse option |
   | Keyestudio | Shenzhen | keyestudio.com | DC/servo/sensors | 4-6d | Arduino edu focus, tutorials |
   | RobotDigg | Dongguan | robotdigg.com | Stepper CNC | 5-8d | Custom shafts, stepper experts |
   | Pololu (China ship) | Shenzhen | pololu.com | All motors/sensors | 7d | Gold standard reliability |

### 3. Tertiary: Korea Local/Emergency (1-3d, 2-3x cost)
   | Name | Website | Notes |
   |------|---------|-------|
   | Panucatt | panucatt.com | 3D printer/robot parts, local stock |
   | Device Mart | devicemart.co.kr | Expensive retail fallback |
   | MISUMI Korea | misumi.co.kr | Precision parts, fast local |

## Onboarding Checklist (per supplier)
1. Alibaba rating >4.8/5, 3+ years, verified docs (bus license, CE/RoHS).
2. Test order: 10pcs motor + sensor, check packaging/quality/delivery.
3. Negotiate Korea shipping terms (DHL account, duties pre-paid).
4. Add to inventory DB with lane priority, lead time, margin targets.
5. Monthly review: defect rate <2%, OTIF >90%.

## Lead-Time Assumptions by Motor Class
| Class | Stock Lead | Custom Lead | Buffer Stock |
|-------|------------|-------------|--------------|
| DC Gear (6-12V) | 3-5d | 15d | 50 units |
| Stepper NEMA17 | 5-7d | 20d | 30 |
| Servo MG996R | 3d | 10d | 100 |
| BLDC 2212 | 7d | 25d | 20 |

## Fallback Rules
- **Lane Fail**: Primary delay >7d → Secondary eComm.
- **Quality Fail** (>5% defect): Blacklist + switch class.
- **Korea Customs Delay**: Pre-clear samples, use express air.
- **High Demand**: Auto-order threshold @50% stock.

## Availability Commitments
- **Repair TAT**: Stock parts 80% cases <3d, full <5d business.
- **Rental**: 2-week buffer per model, reorder @30% stock.
- **SLA**: 98% parts availability for quoted repairs.

## Operational Dependencies (Hand-off to Backend/Frontend)
- **Backend**:
  - SupplierLeadTime model (lane, class, days).
  - InventoryETA API: GET /api/parts/{sku}/eta?lane=primary → {days: 5, confidence: 0.95}
  - Auto-reorder webhook on stock low.
- **Frontend**:
  - Quote page: Show \"Parts ETA: 3-5 days (Waveshare lane)\"
  - Repair status: Progress bar with supplier lane indicator.
  - Configurable fallback messaging.

## Risks & Mitigations (Post to ROBAA-18)
- **Risk**: China export restrictions / Korea import duties rise. **Mitig**: Diversify 30% Korea local, monitor tariffs quarterly.
- **Risk**: Quality variance. **Mitig**: Incoming QC checklist, 10% sample test.
- **Risk**: Currency FX (KRW/CNY). **Mitig**: USD hedge pricing, quarterly margin review.
- **Risk**: Supply chain disruption. **Mitig**: Multi-supplier per class, 4-week buffer strategic stock.