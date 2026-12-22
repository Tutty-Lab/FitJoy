import WidgetKit
import SwiftUI

private let group = "group.com.tuttylab.fitjoy"
private let ink = Color(red: 0.31, green: 0.13, blue: 0.04)

struct StreakEntry: TimelineEntry {
    let date: Date
    let days: Int // practised days so far; the approved concept has no streak
    let done: Bool
    let language: String
    func say(_ de: String, _ vi: String, _ en: String) -> String { language == "vi" ? vi : language == "en" ? en : de }
}

struct StreakProvider: TimelineProvider {
    func placeholder(in context: Context) -> StreakEntry {
        StreakEntry(date: Date(), days: 7, done: true, language: Locale.current.identifier.hasPrefix("vi") ? "vi" : Locale.current.identifier.hasPrefix("en") ? "en" : "de")
    }
    func getSnapshot(in context: Context, completion: @escaping (StreakEntry) -> Void) {
        completion(context.isPreview ? placeholder(in: context) : entry(at: Date()))
    }
    func entry(at now: Date) -> StreakEntry {
        let defaults = UserDefaults(suiteName: group)
        let dates = Set(defaults?.stringArray(forKey: "activeDates") ?? [])
        let formatter = DateFormatter()
        formatter.locale = Locale(identifier: "en_US_POSIX")
        formatter.calendar = Calendar(identifier: .gregorian)
        formatter.dateFormat = "yyyy-MM-dd"
        let done = dates.contains(formatter.string(from: now))
        return StreakEntry(date: now, days: dates.count, done: done, language: defaults?.string(forKey: "language") ?? "de")
    }
    func getTimeline(in context: Context, completion: @escaping (Timeline<StreakEntry>) -> Void) {
        let now = Date()
        let midnight = Calendar.current.startOfDay(for: Calendar.current.date(byAdding: .day, value: 1, to: now)!)
        let next = Calendar.current.date(byAdding: .day, value: 1, to: midnight)!
        completion(Timeline(entries: [entry(at: now), entry(at: midnight), entry(at: next)], policy: .after(next)))
    }
}

struct StreakView: View {
    let entry: StreakEntry
    var body: some View {
        VStack(alignment: .leading, spacing: 8) {
            HStack {
                Image(systemName: entry.done ? "heart.fill" : "heart").font(.system(size: 38)).foregroundColor(Color(red: 0.88, green: 0.44, blue: 0.38))
                Spacer()
                Image("Vestibu").resizable().scaledToFit().frame(width: 44, height: 50).accessibilityHidden(true)
            }
            Text(entry.days == 0 ? entry.say("Los geht’s!", "Cùng tập nhé!", "Let’s go!") : "\(entry.days) " + (entry.days == 1 ? entry.say("Tag geübt", "ngày đã tập", "day practised") : entry.say("Tage geübt", "ngày đã tập", "days practised")))
                .font(.system(size: 24, weight: .heavy, design: .rounded)).foregroundColor(ink).minimumScaleFactor(0.6).lineLimit(1)
            Text(entry.done ? entry.say("Heute geschafft!", "Hôm nay tập xong rồi!", "Done for today!") : entry.say("Eine Minute für heute", "Hôm nay một phút nhé", "One minute for today"))
                .font(.system(size: 12, weight: .semibold, design: .rounded)).foregroundColor(ink.opacity(0.75))
        }
        .padding(16)
        .widgetURL(URL(string: "fitjoy://streak"))
    }
}

@main
struct FitJoyStreakWidget: Widget {
    var body: some WidgetConfiguration {
        StaticConfiguration(kind: "FitJoyStreak", provider: StreakProvider()) { entry in
            if #available(iOSApplicationExtension 17.0, *) {
                StreakView(entry: entry).containerBackground(Color(red: 1, green: 0.97, blue: 0.90), for: .widget)
            } else {
                StreakView(entry: entry).background(Color(red: 1, green: 0.97, blue: 0.90))
            }
        }
        .configurationDisplayName("Gleichgewichts-Code")
        .description("Deine tägliche Minute im Blick. / Một phút mỗi ngày. / Your daily minute.")
        .supportedFamilies([.systemSmall, .systemMedium])
        .contentMarginsDisabled()
    }
}
