# Fixora Database ER Diagram & Schema Specifications

The **Fixora** marketplace database uses MongoDB / Mongoose with relational ObjectIDs.

## Entity Relationship Overview (Mermaid Diagram)

```mermaid
erDiagram
    USER ||--o{ SERVICE : "creates/manages"
    USER ||--o{ BOOKING : "places/receives"
    USER ||--o{ REVIEW : "writes/receives"
    USER ||--o{ NOTIFICATION : "receives"
    USER ||--o{ FAVORITE : "bookmarks"
    SERVICE ||--o{ AVAILABILITY_SLOT : "defines"
    SERVICE ||--o{ BOOKING : "is booked for"
    AVAILABILITY_SLOT ||--o| BOOKING : "reserves slot"
    BOOKING ||--o| REVIEW : "gets rated by"

    USER {
        ObjectId _id PK
        string name
        string email UK
        string passwordHash
        string profilePicUrl
        string role "customer | provider"
        string phone
        string bio
        number rating
        number totalReviews
        date createdAt
    }

    SERVICE {
        ObjectId _id PK
        ObjectId providerId FK
        string title
        string description
        string category
        string rateType "hourly | fixed"
        number rateAmount
        string serviceArea
        boolean isActive
        date createdAt
    }

    AVAILABILITY_SLOT {
        ObjectId _id PK
        ObjectId serviceId FK
        ObjectId providerId FK
        date startTime
        date endTime
        boolean isBooked
        date createdAt
    }

    BOOKING {
        ObjectId _id PK
        ObjectId customerId FK
        ObjectId providerId FK
        ObjectId serviceId FK
        ObjectId slotId FK
        string status "pending | confirmed | in-progress | completed | declined | cancelled"
        string notes
        string address
        string cancellationReason
        date createdAt
    }

    REVIEW {
        ObjectId _id PK
        ObjectId bookingId FK
        ObjectId customerId FK
        ObjectId providerId FK
        number rating "1 - 5"
        string comment
        date createdAt
    }
```
