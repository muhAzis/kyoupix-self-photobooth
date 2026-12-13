import dayjs from "dayjs";
import toNow from "dayjs/plugin/relativeTime";

dayjs.extend(toNow);

export default dayjs;