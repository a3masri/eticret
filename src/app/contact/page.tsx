export default function ContactPage() {
  return (
    <div className="mx-auto max-w-2xl rounded-2xl border border-zinc-200 bg-white p-8">
      <h1 className="text-2xl font-semibold">Contact</h1>
      <p className="mt-2 text-sm text-zinc-600">
        Basic contact page (no email sending in this demo).
      </p>

      <div className="mt-6 grid gap-3 text-sm">
        <div>
          <span className="text-zinc-600">Email:</span>{" "}
          <span className="font-medium">support@mvshop.local</span>
        </div>
        <div>
          <span className="text-zinc-600">Phone:</span>{" "}
          <span className="font-medium">+90 555 000 00 00</span>
        </div>
        <div>
          <span className="text-zinc-600">Hours:</span>{" "}
          <span className="font-medium">Mon–Fri 09:00–18:00</span>
        </div>
      </div>
    </div>
  );
}

