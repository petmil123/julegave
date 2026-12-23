import Image from 'next/image';

export function CalendarTrim() {
  return (
    <>
      <Image className="calendar-bow" src="/calendar/bow.webp" alt="" width={500} height={457} unoptimized />
      <Image className="calendar-wax" src="/calendar/wax-seal.webp" alt="" width={192} height={192} unoptimized />
    </>
  );
}
