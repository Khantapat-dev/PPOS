import {
  UserRound,
  Phone,
  CalendarDays,
  StickyNote,
} from "lucide-react";

import { formatDate } from "../../../utils/formatDate";

const OrderInformation = ({ order }) => {
  const hasInformation = Boolean(
    order.customer?.name ||
    order.customer?.phone ||
    order.dueDate ||
    order.note,
  );

  if (!hasInformation) return null;

  return (
    <div className="space-y-4 border-b border-border p-4">
      <h3 className="text-sm font-semibold">
        ข้อมูลเพิ่มเติม
      </h3>

      <div className="space-y-3">
        {order.customer?.name && (
          <div className="flex items-start gap-3">
            <UserRound
              size={18}
              className="shrink-0 text-text-secondary"
            />

            <div className="min-w-0">
              <p className="text-xs text-text-secondary">
                ลูกค้า / บริษัท
              </p>

              <p className="mt-1 break-words text-sm font-medium">
                {order.customer.name}
              </p>
            </div>
          </div>
        )}

        {order.customer?.phone && (
          <div className="flex items-start gap-3">
            <Phone
              size={18}
              className="shrink-0 text-text-secondary"
            />

            <div>
              <p className="text-xs text-text-secondary">
                เบอร์โทรศัพท์
              </p>

              <p className="mt-1 text-sm">
                {order.customer.phone}
              </p>
            </div>
          </div>
        )}

        {order.dueDate && (
          <div className="flex items-start gap-3">
            <CalendarDays
              size={18}
              className="shrink-0 text-text-secondary"
            />

            <div>
              <p className="text-xs text-text-secondary">
                กำหนดชำระเงิน
              </p>

              <p className="mt-1 text-sm">
                {formatDate(order.dueDate)}
              </p>
            </div>
          </div>
        )}
      </div>

      {order.note && (
        <div className="rounded-lg border border-amber-100 bg-amber-50 p-3">
          <div className="flex items-center gap-2 text-amber-700">
            <StickyNote size={16} />

            <p className="text-sm font-medium">
              หมายเหตุ
            </p>
          </div>

          <p className="mt-2 whitespace-pre-wrap break-words text-sm leading-relaxed text-amber-900">
            {order.note}
          </p>
        </div>
      )}
    </div>
  );
};

export default OrderInformation;