from collections.abc import AsyncIterator

from sqlalchemy.ext.asyncio import AsyncSession, async_sessionmaker, create_async_engine


class Database:
    def __init__(self) -> None:
        self.engine = None
        self.session_factory = None
        self.url = None

    def init(self, database_url: str) -> None:
        if self.engine is not None and self.url == database_url:
            return

        self.url = database_url
        self.engine = create_async_engine(database_url, future=True)
        self.session_factory = async_sessionmaker(
            self.engine,
            expire_on_commit=False,
            class_=AsyncSession,
        )

    async def get_session(self) -> AsyncIterator[AsyncSession]:
        if self.session_factory is None:
            raise RuntimeError("Database is not initialized.")
        async with self.session_factory() as session:
            yield session


db = Database()
