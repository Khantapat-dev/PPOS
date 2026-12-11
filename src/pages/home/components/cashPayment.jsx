import { formatCurrency } from "../../../utils/formatCurrency";

const CashPayment = ({
  total,
  receivedAmount,
  onChange,
}) => {
  const received = Number(receivedAmount) || 0;

  const change = Math.max(
    0,
    (Math.round(received * 100) -
      Math.round(total * 100)) / 100
  );

  const quickAmounts = [
    20,
    50,
    100,
    500,
    1000,
  ];

  return (
    <div className="space-y-4">
      {/* Received Amount */}
      <div>
        <label
          htmlFor="received-amount"
          className="mb-2 block text-sm font-medium"
        >
          จำนวนเงินที่ได้รับ
        </label>

        <input
          id="received-amount"
          type="number"
          min={0}
          step={0.01}
          value={receivedAmount}
          onChange={(e) => onChange(e.target.value)}
          placeholder="0.00"
          inputMode="decimal"
          className="h-12 w-full min-w-0 rounded-lg border border-border px-3 text-right text-xl font-semibold tabular-nums outline-none focus:border-primary sm:h-14 sm:px-4 sm:text-2xl"
        />
      </div>

      {/* Quick Amount */}
      <div className="grid grid-cols-3 gap-1.5 sm:gap-2">
        <button
          type="button"
          onClick={() => onChange(String(total))}
          className="rounded-lg border border-primary py-3 text-sm sm:text-base font-medium text-primary hover:bg-primary-light"
        >
          พอดี
        </button>

        {quickAmounts.map((amount) => (
          <button
            key={amount}
            type="button"
            onClick={() =>
              onChange(String(
                Math.round((received + amount) * 100) / 100
              ))
            }
            className="rounded-lg border border-border py-3 font-medium hover:border-primary hover:text-primary"
          >
            +{amount} ฿
          </button>
        ))}
      </div>

      {/* Change */}
      <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl bg-green-50 p-3 sm:p-4">
        <span className="font-medium text-green-700">
          เงินทอน
        </span>

        <span className="min-w-0 break-words text-xl font-semibold tabular-nums text-green-700 sm:text-2xl">
          {formatCurrency(change)} ฿
        </span>
      </div>

      {received < total && (
        <p className="text-sm text-danger">
          จำนวนเงินที่ได้รับยังไม่เพียงพอ
        </p>
      )}
    </div>
  );
};

export default CashPayment;